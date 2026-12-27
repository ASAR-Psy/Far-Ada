# Cuidados que las lecciones y los retos deben respetar

- **Dos familias de voltaje.** El Arduino Uno trabaja a 5 V; la Raspberry Pi Pico y las ESP32-C3, a 3,3 V. No conectar una salida de 5 V a un pin de estas placas.
  La Pico [no tolera 5 V en sus pines](https://files.waveshare.com/wiki/common/Raspberry-pi-pico-faq.pdf).
- **LM35DZ con el Arduino Uno.** Necesita [de 4 a 30 V](https://www.ti.com/product/LM35), así que no sirve alimentado a 3,3 V.
- **LED siempre con resistencia.** Diseñar para 20 mA o menos por pin del Uno, según su [diagrama oficial](https://docs.arduino.cc/resources/pinouts/A000073-full-pinout.pdf).
- **Subir el programa antes de armar.** Un programa anterior puede dejar un pin como salida; si ese pin va a un botón con GND, al presionarlo hay un cortocircuito.
- **Relé:** solo con cargas de batería o USB. Nunca con la red eléctrica.
- **Multímetro:** solo en circuitos de batería o USB. Para medir corriente se conecta en serie, nunca directo entre los polos de una fuente.
- **Batería de 9 V:** solo al conector DC del Uno. Nunca directa a la Pico ni a una ESP32.
- **Cautín:** ventilación, soporte y gafas.
- **Motor y servo:** no alimentar el motor desde un pin; usar un módulo controlador.
- **Electrodos en el cuerpo (AD8232):** 3,3 V, solo batería, portátil desconectado y nada conectado a la red eléctrica. Es un ejercicio de aprendizaje, no un aparato médico.

## Por confirmar antes de escribir el reto que los use

- [ ] Voltaje de trabajo del RC522 y de la TFT, en la hoja de cada módulo.
- [ ] Límite de voltaje de los pines de la ESP32-C3, en la hoja de datos de Espressif.
