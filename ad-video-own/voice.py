"""Озвучка: python3 voice.py <голос.onnx> → voice.wav и timing.js (метки сцен). Нужны piper-tts, numpy.
«|» делит фразу на метки, число после текста — пауза после фразы, с."""
import sys,json,wave,numpy as np
if len(sys.argv)>2: sys.path.insert(0,sys.argv[2])
from piper import PiperVoice,SynthesisConfig
LINES=[("Клиент спросил цену.",.3),("И ушёл к другому.",.35),("Знакомо?",.55),
("Пока вы работаете, в телефоне копятся вопросы:|",.12),("Сколько сто́ит?",.12),("Где вы находитесь?",.12),("Есть ли время на сегодня?",.6),
("Ответили вечером?",.4),("Клиента уже нет.",.65),("Я делаю сайт,| который отвечает за вас.",.65),
("На одной странице:",.15),("цены,",.08),("фото,",.08),("адрес",.05),("и запись.",.6),
("Клиент сам выбирает услугу и время.",.4),("А вам приходит готовое сообщение в Вотса́п.",.65),
("Вот как это выглядит.",.35),("Для барбершопа.",1.3),("Для кафе.",1.3),("Для пекарни.",1.3),
("Сначала я покажу ваш будущий сайт| бесплатно.",.3),("Уже на следующий рабочий день.",.65),
("Понравилось?",.35),("Три рабочих дня, и сайт готов.",.65),("Не понравилось?",.35),("Вы ничего не должны.",.7),
("Это Эй Экс Сту́дио.",.25),("Сайт, где клиенты записываются сами.",2.2)]
m=PiperVoice.load(sys.argv[1]); r=m.config.sample_rate; out=[np.zeros(int(.35*r))]; T=[]; n=len(out[0])
for s,g in LINES:
    p=[q for q in s.split('|') if q.strip()]
    x=np.concatenate([c.audio_float_array for c in m.synthesize(s.replace('|',''),SynthesisConfig(length_scale=.9,noise_scale=.6,noise_w_scale=.7))]).astype(float)
    e=np.convolve(np.abs(x),np.ones(int(.02*r))/int(.02*r),'same'); k=np.where(e>.012)[0]; x=x[max(0,k[0]-int(.02*r)):k[-1]+int(.06*r)]
    x*=.2/np.sqrt((x**2).mean()); f=int(.008*r); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    T.append(n/r)
    if len(p)>1: # граница внутри фразы: самое тихое место рядом с ожидаемым
        c=int(len(x)*len(p[0])/len(''.join(p))); w=int(.3*r); e=np.convolve(np.abs(x),np.ones(int(.04*r)),'same'); a=max(0,c-w); T.append((n+a+int(np.argmin(e[a:c+w])))/r)
    out+=[x,np.zeros(int(g*r))]; n+=len(x)+int(g*r)
x=np.concatenate(out); x=np.tanh(x*1.1); x*=.9/np.abs(x).max()
w=wave.open('voice.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(r); w.writeframes((x*32000).astype('<i2').tobytes()); w.close()
T=[round(t,3) for t in T]; D=round(n/r,2); open('timing.js','w').write(f'const T={json.dumps(T)},DUR={D};\n'); print(len(T),D,T)
