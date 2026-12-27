import { assetUrl } from '../game/assets';

const shotTime = 4000;
const shots = [
  ['intro-flight', 'Một chuyến bay trở về nhà...'],
  ['intro-cockpit', 'Hashoo mang theo một rương HSK quý giá.'],
  ['intro-storm', 'Nhưng cơn bão kỳ lạ đã thức tỉnh.'],
  ['intro-hsk-scatter', 'Chiếc rương bật mở. HSK rơi khắp khu rừng!'],
  ['intro-landing-clean', 'Hashoo sống sót... nhưng những đồng HSK đã biến mất.'],
  ['intro-forest-discovery', 'Tìm lại HSK. Khám phá khu rừng. Trở về nhà.'],
] as const;

const props = {
  clouds: new URL('../../assets/intro/layers/clouds.png', import.meta.url).href,
  propeller: new URL('../../assets/intro/layers/propeller.png', import.meta.url).href,
  storm: new URL('../../assets/intro/layers/storm.png', import.meta.url).href,
};

function layer(parent: HTMLElement, source: string, style: string) {
  const image = document.createElement('img');
  image.src = source;
  image.alt = '';
  image.className = style;
  parent.append(image);
  return image;
}

export function playIntro(parent: HTMLElement, reduced: boolean, onFinish: () => void) {
  const sequence = document.createElement('section');
  sequence.className = 'intro';
  sequence.setAttribute('aria-label', 'Câu chuyện mở đầu');
  const scene = document.createElement('div');
  scene.className = 'intro-scene';
  scene.setAttribute('aria-hidden', 'true');
  const caption = document.createElement('p');
  caption.className = 'intro-caption';
  caption.setAttribute('aria-live', 'polite');
  const skip = document.createElement('button');
  skip.type = 'button';
  skip.className = 'intro-skip';
  skip.textContent = 'Bỏ qua';
  sequence.append(scene, caption, skip);

  const frames = shots.map(([id], index) => {
    const frame = document.createElement('div');
    frame.className = `intro-shot shot-${index + 1}`;
    frame.hidden = true;
    const camera = document.createElement('div');
    camera.className = 'intro-camera';
    frame.append(camera);
    layer(camera, assetUrl(id), 'intro-background');
    if (index === 0 || index === 2) {
      if (index === 2) layer(camera, props.storm, 'intro-storm');
      layer(camera, props.propeller, 'intro-propeller propeller-near');
      layer(camera, props.propeller, 'intro-propeller propeller-far');
      layer(frame, props.clouds, 'intro-clouds');
    }
    if (index === 3) {
      const flight = [[27, 26, 11, 55], [29, 28, 25, 69], [34, 25, 42, 59],
        [32, 30, 53, 72], [37, 25, 65, 54], [36, 31, 79, 64], [25, 24, 24, 78]];
      flight.forEach(([x, y, endX, endY], coin) => {
        const coinLayer = layer(camera, assetUrl('hud-hsk'), 'intro-coin');
        coinLayer.style.left = x + '%';
        coinLayer.style.top = y + '%';
        coinLayer.style.setProperty('--drift-x', (endX - x) + 'cqw');
        coinLayer.style.setProperty('--drift-y', (endY - y) * 9 / 16 + 'cqw');
        coinLayer.style.setProperty('--delay', coin * .15 + 's');
      });
    }
    if (index === 4) {
      layer(camera, props.clouds, 'intro-smoke');
      const walker = document.createElement('div');
      walker.className = 'intro-walker';
      layer(walker, assetUrl('hashoo-run'), 'intro-walk-sheet');
      camera.append(walker);
    }
    scene.append(frame);
    return frame;
  });

  const listeners = new AbortController();
  let tick: number | undefined;
  let finished = false;
  let current = -1;
  const finish = () => {
    if (finished) return;
    finished = true;
    if (tick !== undefined) window.clearInterval(tick);
    listeners.abort();
    onFinish();
  };
  skip.addEventListener('click', finish, { signal: listeners.signal });
  sequence.addEventListener('keydown', event => {
    if (event.key === 'Escape') finish();
  }, { signal: listeners.signal });
  sequence.classList.toggle('intro-still', reduced);
  parent.replaceChildren(sequence);
  skip.focus({ preventScroll: true });

  let lastUpdate = performance.now();
  let elapsed = 0;
  const updateShot = () => {
    const now = performance.now();
    if (!document.hidden && !parent.closest('[inert]')) elapsed += now - lastUpdate;
    lastUpdate = now;
    const index = Math.floor(elapsed / shotTime);
    if (index >= shots.length) {
      finish();
    } else if (index !== current) {
      if (current >= 0) frames[current].hidden = true;
      current = index;
      frames[index].hidden = false;
      caption.textContent = shots[index][1];
    }
  };
  updateShot();
  tick = window.setInterval(updateShot, 40);
}
