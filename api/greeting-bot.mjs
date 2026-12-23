// Телеграм-бот: сам отвечает на ежедневные пожелания одного человека.
// Работает через Telegram Business: бот подключён к личному аккаунту владельца
// и пишет от его имени. Отвечает не чаще раза в 12 часов и присылает владельцу отчёт.
// Если в сообщении есть вопрос или оно длинное, сам не отвечает, а предлагает варианты с кнопками.
//
// Переменные окружения в Vercel:
//   BOT_TOKEN  токен от @BotFather
//   HER_ID     её @username или числовой id (если пусто, бот пришлёт id автора пожелания)
//   AUTO       off = не отвечать самому, только предлагать варианты
// После деплоя один раз открыть /api/greeting-bot, чтобы включить вебхук.
import { createHash } from 'node:crypto';

// Тексты можно свободно менять. Они без «ты/вы» и подходят к обоим вариантам.
const THANKS = [
  'Доброе утро! Спасибо большое за тёплые пожелания 🌷',
  'Привет! Спасибо, очень приятно начинать день с таких слов 😊',
  'Доброе утро! Благодарю от души, сразу настроение поднялось ☀️',
  'Спасибо за такое доброе внимание каждое утро, это очень ценно 🙏',
  'Привет! Спасибо за заботу и позитив, они очень заряжают ✨',
];
const WISHES = [
  'И взаимно желаю хорошего дня и прекрасного настроения!',
  'Пусть сегодня всё складывается легко, а рядом будут приятные люди 🌸',
  'Желаю спокойного, светлого дня и побольше поводов для улыбки 😊',
  'Пусть день будет в радость, а сил хватит на всё задуманное 💪',
  'Желаю вдохновения, благодарных клиентов и уютного вечера ☕',
];

const GREETING = new RegExp(
  [
    'добр(ое|ого|ым) утр', 'с добрым утр', 'добр(ый|ого) (день|дня|вечер)',
    '(хорош|прекрасн|отличн|чудесн|замечательн|удачн|продуктивн|светл|тёпл|тепл|добр|классн|лёгк|легк|приятн)[а-яё]* (и [а-яё]+ )?(дня|утра|вечера|недели|выходных|настроени)',
    'добр(ий|ого) (ранок|ранку|день|дня)', 'доброго ранку',
    '(гарн|чудов|прекрасн|хорош)[а-яіїєґ]* (дня|ранку|вечора|тижня|вихідних|настрою)',
    '^(привет|привіт|здравствуй)[а-яёії]*[^а-яёa-zіїєґ]*$',
  ].join('|'),
  'iu',
);

const isGreeting = (text) => GREETING.test(text.replace(/\s+/g, ' ').trim());
const isHer = (user, target) =>
  String(user.id) === target ||
  (user.username || '').toLowerCase() === target.replace(/^@/, '').toLowerCase();
const reply = (t, w) => `${THANKS[t]}\n${WISHES[w]}`;
const AUTO_GAP = 12 * 3600;
// Вопрос или длинный текст требует живого ответа.
const canAutoReply = (text) => process.env.AUTO !== 'off' && !text.includes('?') && text.length <= 200;
const linkOf = (msg) => msg?.entities?.find((e) => e.type === 'text_link')?.url;
const secret = () => createHash('sha256').update(`webhook:${process.env.BOT_TOKEN}`).digest('hex');

async function tg(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.ok) {
    throw Object.assign(new Error(`${method}: ${data.description}`), { code: data.error_code });
  }
  return data.result;
}

// Базы данных нет: адрес ответа хранится в ссылке внутри сообщения бота, выбор хранится в кнопках.
function card(link, t, w) {
  const head = '💌';
  const list = (items, chosen) =>
    items.map((s, i) => `${i === chosen ? '✅' : '▫️'} ${i + 1}. ${s}`).join('\n');
  const row = (icon, items, chosen, data) =>
    items.map((_, i) => ({
      text: i === chosen ? `✅ ${i + 1}` : `${icon} ${i + 1}`,
      callback_data: data(i),
    }));
  return {
    text: `${head} Пришло пожелание, пора ответить!\n\nБлагодарность 🙏\n${list(THANKS, t)}\n\nПожелание ☀️\n${list(WISHES, w)}\n\nВыбери по одному варианту или сразу нажми «Отправить».`,
    entities: [{ type: 'text_link', offset: 0, length: head.length, url: link }],
    link_preview_options: { is_disabled: true },
    reply_markup: {
      inline_keyboard: [
        row('🙏', THANKS, t, (i) => `pick:${i}:${w}`),
        row('☀️', WISHES, w, (i) => `pick:${t}:${i}`),
        [{ text: '📤 Отправить', callback_data: `send:${t}:${w}` }],
        [{ text: 'Уже ответил', callback_data: 'done' }],
      ],
    },
  };
}

// Время последнего автоответа хранится в закреплённом сообщении в чате владельца с ботом.
async function lastAutoReply(ownerChat) {
  const { pinned_message: pinned } = await tg('getChat', { chat_id: ownerChat });
  const link = linkOf(pinned);
  return link ? Number(new URL(link).searchParams.get('d')) || 0 : 0;
}

async function onBusinessMessage(msg) {
  // В личном чате chat.id совпадает с id собеседника, так отсекаются сообщения самого владельца.
  const text = msg.text || msg.caption || '';
  if (msg.from?.id !== msg.chat.id || !isGreeting(text)) return;
  const target = (process.env.HER_ID || '').trim();
  if (target && !isHer(msg.from, target)) return;

  const conn = await tg('getBusinessConnection', { business_connection_id: msg.business_connection_id });
  if (!target) {
    await tg('sendMessage', {
      chat_id: conn.user_chat_id,
      text: `Пожелание прислал(а) ${msg.from.first_name}. Если это она, запиши в Vercel переменную HER_ID = ${msg.from.id} и сделай Redeploy.`,
    });
    return;
  }
  // Каждый день предлагается новая пара, повтор только через 25 дней.
  const day = Math.floor(msg.date / 86400);
  const t = day % THANKS.length;
  const w = (day + Math.floor(day / THANKS.length)) % WISHES.length;
  const link = `https://telegram.org/?${new URLSearchParams({ c: msg.business_connection_id, u: msg.chat.id, d: msg.date })}`;
  const auto = canAutoReply(text);
  if (auto && msg.date - (await lastAutoReply(conn.user_chat_id)) < AUTO_GAP) return;

  const notice = await tg('sendMessage', { chat_id: conn.user_chat_id, ...card(link, t, w) });
  if (!auto) return;
  // Сначала закрепляем отметку, потом отвечаем: при любом сбое останется карточка с кнопками, а не дубль.
  const at = { chat_id: conn.user_chat_id, message_id: notice.message_id };
  const morning = /утр|ранок|ранк/i.test(text);
  const answer = morning ? reply(t, w) : reply(t, w).replace('Доброе утро!', 'Привет!');
  try {
    await tg('pinChatMessage', { ...at, disable_notification: true });
    await tg('sendMessage', { business_connection_id: msg.business_connection_id, chat_id: msg.chat.id, text: answer });
  } catch (e) {
    console.error(e.message);
    return;
  }
  // Ссылка с отметкой времени должна остаться в тексте закреплённого сообщения.
  await tg('editMessageText', {
    ...at,
    text: `💌 Ответ отправлен автоматически:\n\n${answer}`,
    entities: [{ type: 'text_link', offset: 0, length: 2, url: link }],
    link_preview_options: { is_disabled: true },
  }).catch((e) => console.error(e.message));
}

async function onButton(query) {
  const answer = (text, show_alert = false) =>
    tg('answerCallbackQuery', { callback_query_id: query.id, text, show_alert }).catch(() => {});
  const msg = query.message;
  const link = linkOf(msg);
  if (!link) return answer('Сообщение слишком старое');
  const at = { chat_id: msg.chat.id, message_id: msg.message_id };
  const [action, a, b] = query.data.split(':');
  const t = Number(a);
  const w = Number(b);

  if (action === 'done') {
    await tg('editMessageText', { ...at, text: '👌 Отлично, ответ уже отправлен.' });
    return answer();
  }
  if (!THANKS[t] || !WISHES[w]) return answer('Варианты изменились, дождись нового пожелания');
  if (action === 'pick') {
    // Повторное нажатие на выбранный вариант даёт «message is not modified», это не ошибка.
    await tg('editMessageText', { ...at, ...card(link, t, w) }).catch((e) => {
      if (e.code !== 400) throw e;
    });
    return answer();
  }

  // Убрать кнопки может только первое нажатие, поэтому двойной тап не отправит ответ дважды.
  try {
    await tg('editMessageReplyMarkup', at);
  } catch {
    return answer();
  }
  const to = new URL(link).searchParams;
  try {
    await tg('sendMessage', {
      business_connection_id: to.get('c'),
      chat_id: Number(to.get('u')),
      text: reply(t, w),
    });
  } catch (e) {
    console.error(e.message);
    await tg('editMessageReplyMarkup', { ...at, reply_markup: card(link, t, w).reply_markup }).catch(() => {});
    return answer('Не отправилось. Проверь, что боту разрешено отвечать на сообщения и что с её сообщения не прошло 24 часа.', true);
  }
  await tg('editMessageText', { ...at, text: `✅ Отправлено:\n\n${reply(t, w)}` }).catch(() => {});
  return answer('Отправлено');
}

export async function POST(request) {
  if (!process.env.BOT_TOKEN || request.headers.get('x-telegram-bot-api-secret-token') !== secret()) {
    return new Response('forbidden', { status: 403 });
  }
  const update = await request.json();
  try {
    if (update.business_message) await onBusinessMessage(update.business_message);
    else if (update.callback_query) await onButton(update.callback_query);
    else if (update.message?.text?.startsWith('/start')) {
      await tg('sendMessage', {
        chat_id: update.message.chat.id,
        text: 'Привет! Подключи меня к своему аккаунту в настройках Telegram и разреши отвечать на сообщения. Когда придёт пожелание, я отвечу и пришлю отчёт.',
      });
    }
  } catch (e) {
    console.error(e.message);
    // Сбой сети или Telegram: просим прислать событие ещё раз. На ошибки 4xx повтор не поможет.
    if (!e.code || e.code === 429 || e.code >= 500) return new Response('retry', { status: 500 });
  }
  return new Response('ok');
}

// Открывается один раз в браузере: включает вебхук на адрес самого сайта.
export async function GET() {
  const text = (s, status = 200) =>
    new Response(s, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!process.env.BOT_TOKEN || !host) return text('Не задана переменная BOT_TOKEN в Vercel (после добавления нужен Redeploy).', 500);
  try {
    await tg('setWebhook', {
      url: `https://${host}/api/greeting-bot`,
      secret_token: secret(),
      max_connections: 1, // события по одному, чтобы два пожелания подряд не дали два ответа
      allowed_updates: ['message', 'business_message', 'callback_query'],
    });
    return text('Бот включён.');
  } catch (e) {
    console.error(e.message);
    return text('Telegram не принял запрос. Проверь BOT_TOKEN.', 502);
  }
}
