import google from 'googlethis';

async function test() {
  try {
    const images = await google.image('Jabra Elite 8 Active earbuds', { safe: false });
    console.log(images.length > 0 ? images[0].url : 'No images found');
  } catch(e) {
    console.log(e.message);
  }
}
test();
