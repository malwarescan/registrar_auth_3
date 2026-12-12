// Lets tsx scripts import components that import images (BrandLogo): a static-image object like Next's loader.
for (const ext of [".png", ".jpg", ".svg"]) {
  require.extensions[ext] = (module) => {
    module.exports = { src: "/stub" + ext, width: 1, height: 1 };
  };
}
