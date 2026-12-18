# Google Flow — Вариант 2: Новая ракета с 4 круглыми иллюминаторами и спиральным подлётом

## 1. Новые референсы (уже сохранены в `Apps/probnaya-ali/assets/scenes/`)
- **Новая ракета с 4 окнами в небе (основной референс):** `rocket-portholes-sky.jpg`
- **Та же ракета с 4 окнами на взлёте в космос (доп. референс):** `rocket-portholes-space.jpg`
- **Фон неба с облаками + космос сверху:** `sky-intro-desktop.jpg` (`16:9`) / `sky-intro-mobile.jpg` (`9:16`)
- **Финальный космический фон:** `space-bg-desktop.jpg` (`16:9`) / `space-bg-mobile.jpg` (`9:16`)

### Что прикрепить в Google Flow (`Ingredients to Video`, модель `Veo 3.1`)
- Для **16:9**: `sky-intro-desktop.jpg` + `rocket-portholes-sky.jpg` + `space-bg-desktop.jpg` *(если доступен 4-й слот — добавьте `rocket-portholes-space.jpg`)*
- Для **9:16**: `sky-intro-mobile.jpg` + `rocket-portholes-sky.jpg` + `space-bg-mobile.jpg` *(если доступен 4-й слот — добавьте `rocket-portholes-space.jpg`)*

---

## 2. Промпт для `16:9` (компьютер)

```text
Pixar 3D animated movie opening sequence, ultra-smooth cinematic motion, joyful bright sunlit lighting, zero text, zero logos, zero watermarks.
The shot opens on a bright, airy daytime light-blue sky packed with lots of billowing sunlit white clouds at multiple depths, smoothly deepening near the very top edge into rich royal blue and dark starry cosmos.
Far in the distance through the lush fluffy clouds, the glossy pearl-white enclosed retro-futuristic rocket from the reference image (with crimson-red pointed nose cone, red tail fins, royal-blue and gold accent stripes, golden star emblem, and FOUR LARGE round crystal-clear glass porthole windows lined up along its side) zooms playfully forward toward the camera in a whimsical, slightly chaotic loose spiral trajectory—weaving, looping gently, and corkscrewing joyfully through the sunlit clouds with a glowing orange-gold flame trail behind it.
As the rocket approaches very close to the camera, it smoothly straightens out of its playful spiral, swoops into a graceful banking turn right in front of the viewer, and levels out horizontally SIDEWAYS in full side profile pointing to the right—hovering close up with a gentle buoyant rock as it stops!
All FOUR LARGE round glass porthole windows are front and center, warmly lit inside with ultra-clear transparent glass and minimal glare so all four cute 3D heroes are crystal clear and unmistakably visible behind the glass in exact left-to-right order:
- Window 1 (leftmost): white-and-lavender robot Robbie with glowing cyan smiling screen face and yellow-tipped antenna, happily waving through the glass.
- Window 2: bright green alien Spark with two antennae and big glossy black eyes, grinning wide and waving both hands behind the glass.
- Window 3: golden-yellow and dark-navy helmeted robot Astra with glowing cyan eyes, nodding cheerfully and flashing a peace sign through the glass.
- Window 4 (front right): spiky brown-haired boy Quant with aviator goggles on his forehead and red-blue lightning suit, smiling brightly and waving enthusiastically right behind the front glass porthole.
All four heroes come alive like a real Pixar cartoon—blinking, beaming with joy, nodding, and waving warmly at the viewer through the crystal-clear round windows.
Then comes a super smooth, controlled takeoff: keeping the enclosed rocket rigid, straight, and centered, the rocket's red nose cone gradually and gracefully pitches upward in one fluid continuous arc—smoothly changing its angle from horizontal (0 degrees) through a clean 45-degree climb until pointing straight up (90 degrees vertical), with zero wobble and zero distortion—while the four heroes remain clearly visible cheering through the four round portholes.
Right as the nose finishes tilting upward, a powerful blazing bright golden-orange rocket flame with glowing sparks roars straight down out of the rear engine nozzle, propelling the rocket straight upward along its vertical axis until it blasts cleanly out the top edge of the frame into deep space.
Immediately trailing right behind the rocket's glowing fire exhaust, deep purple-indigo starry cosmos with glowing nebulae, a large purple cratered moon top-right, a small planet top-left, floating asteroids, and glowing Earth clouds at the bottom pulls smoothly upward in a seamless soft gradient, replacing the daytime sky until the final frames hold on clean, calm deep cosmic space.
```

---

## 3. Промпт для `9:16` (телефон)

```text
Vertical 9:16 Pixar 3D animated movie opening sequence for mobile screen, ultra-smooth cinematic motion, joyful bright sunlit lighting, zero text, zero logos, zero watermarks.
The shot opens on a bright, airy daytime light-blue sky packed with lots of billowing sunlit white clouds across the lower and middle sky, smoothly deepening near the top edge into rich royal blue and dark starry cosmos.
Far in the distance through the lush fluffy clouds, the glossy pearl-white enclosed retro-futuristic rocket from the reference image (with crimson-red pointed nose cone, red tail fins, royal-blue and gold accent stripes, golden star emblem, and FOUR LARGE round crystal-clear glass porthole windows lined up along its side) zooms playfully forward toward the camera in a whimsical, slightly chaotic loose spiral trajectory—weaving, looping gently, and corkscrewing joyfully through the sunlit clouds with a glowing orange-gold flame trail behind it.
As the rocket approaches very close to the camera, it smoothly straightens out of its playful spiral, swoops into a graceful banking turn right in front of the viewer, and levels out horizontally SIDEWAYS in full side profile pointing to the right—framed cleanly so the entire enclosed rocket and all four round windows fit comfortably inside the 9:16 vertical phone frame, hovering close up with a gentle buoyant rock as it stops!
All FOUR LARGE round glass porthole windows are front and center, warmly lit inside with ultra-clear transparent glass and minimal glare so all four cute 3D heroes are crystal clear and unmistakably visible behind the glass in exact left-to-right order:
- Window 1 (leftmost): white-and-lavender robot Robbie with glowing cyan smiling screen face and yellow-tipped antenna, happily waving through the glass.
- Window 2: bright green alien Spark with two antennae and big glossy black eyes, grinning wide and waving both hands behind the glass.
- Window 3: golden-yellow and dark-navy helmeted robot Astra with glowing cyan eyes, nodding cheerfully and flashing a peace sign through the glass.
- Window 4 (front right): spiky brown-haired boy Quant with aviator goggles on his forehead and red-blue lightning suit, smiling brightly and waving enthusiastically right behind the front glass porthole.
All four heroes come alive like a real Pixar cartoon—blinking, beaming with joy, nodding, and waving warmly at the viewer through the crystal-clear round windows.
Then comes a super smooth, controlled takeoff: keeping the enclosed rocket rigid, straight, and centered in the vertical frame, the rocket's red nose cone gradually and gracefully pitches upward in one fluid continuous arc—smoothly changing its angle from horizontal (0 degrees) through a clean 45-degree climb until pointing straight up (90 degrees vertical), with zero wobble and zero distortion—while the four heroes remain clearly visible cheering through the four round portholes.
Right as the nose finishes tilting upward, a powerful blazing bright golden-orange rocket flame with glowing sparks roars straight down out of the rear engine nozzle, propelling the rocket straight upward along its vertical axis until it blasts cleanly out the top edge of the frame into deep space.
Immediately trailing right behind the rocket's glowing fire exhaust, deep purple-indigo starry cosmos with glowing nebulae, a purple cratered moon top-right, a small planet top-left, floating asteroids, and glowing Earth clouds at the bottom pulls smoothly upward in a seamless soft gradient, replacing the daytime sky until the final frames hold on clean, calm deep cosmic space.
```
