/* Rail Jatra — Core Graphics Module (PBR, GLB/DAE Model Loader & Post-Processing)
 * Designed to degrade gracefully if optional Three.js addons fail to load.
 */
(function () {
  const T = window.THREE;
  if (!T) return;

  const texLoader = new T.TextureLoader();

  /**
   * Load a real PBR texture set (albedo/normal/roughness/ao/bump) from URLs.
   * Returns a MeshStandardMaterial ready for realistic lighting.
   */
  function createPBRMaterial(opts = {}) {
    const {
      color = 0xffffff,
      roughness = 0.85,
      metalness = 0.05,
      repeat = [1, 1],
      anisotropy = 8,
      map = null,
      normalMap = null,
      roughnessMap = null,
      aoMap = null,
      bumpMap = null,
      bumpScale = 0.04,
      side = T.FrontSide,
      envMapIntensity = 0.55
    } = opts;

    const loadTex = (url, isColor) => {
      if (!url) return null;
      const tx = texLoader.load(url);
      tx.wrapS = tx.wrapT = T.RepeatWrapping;
      tx.repeat.set(repeat[0], repeat[1]);
      tx.anisotropy = anisotropy;
      if (isColor) tx.encoding = T.sRGBEncoding;
      return tx;
    };

    return new T.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      side,
      envMapIntensity,
      map: loadTex(map, true),
      normalMap: loadTex(normalMap, false),
      roughnessMap: loadTex(roughnessMap, false),
      aoMap: loadTex(aoMap, false),
      bumpMap: loadTex(bumpMap, false),
      bumpScale
    });
  }

  /**
   * Unified 3D model loader for .glb/.gltf (recommended) and .dae (Collada/SketchUp).
   */
  function loadModel(url, opts = {}) {
    const { castShadow = true, receiveShadow = true, scale = 1, onProgress } = opts;
    const lower = url.toLowerCase();

    return new Promise((resolve, reject) => {
      const setup = root => {
        if (scale !== 1) root.scale.setScalar(scale);
        root.traverse(obj => {
          if (obj.isMesh) {
            obj.castShadow = castShadow;
            obj.receiveShadow = receiveShadow;
            if (obj.material && obj.material.map) {
              obj.material.map.encoding = T.sRGBEncoding;
              obj.material.map.anisotropy = 8;
            }
          }
        });
        resolve(root);
      };

      if (lower.endsWith('.glb') || lower.endsWith('.gltf')) {
        if (!T.GLTFLoader) return reject(new Error('GLTFLoader is not loaded'));
        new T.GLTFLoader().load(url, g => setup(g.scene), onProgress, reject);
      } else if (lower.endsWith('.dae')) {
        if (!T.ColladaLoader) return reject(new Error('ColladaLoader is not loaded'));
        new T.ColladaLoader().load(url, c => setup(c.scene), onProgress, reject);
      } else {
        reject(new Error('Unsupported model format: ' + url));
      }
    });
  }

  /**
   * Post-processing pipeline (RenderPass + subtle UnrealBloomPass).
   * Safe fallback to renderer.render() if addons are unavailable.
   */
  function initPostProcessing(renderer, scene, camera, opts = {}) {
    const hasPP =
      T.EffectComposer &&
      T.RenderPass &&
      T.ShaderPass &&
      T.UnrealBloomPass &&
      T.CopyShader &&
      T.LuminosityHighPassShader;

    if (!hasPP) {
      return {
        enabled: false,
        bloom: null,
        resize: () => {},
        render: () => renderer.render(scene, camera)
      };
    }

    const composer = new T.EffectComposer(renderer);
    composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    composer.setSize(window.innerWidth, window.innerHeight);

    const renderPass = new T.RenderPass(scene, camera);
    composer.addPass(renderPass);

    // Tuned high threshold so daytime sky doesn't wash out, while headlights/lamps/signals glow softly
    const bloom = new T.UnrealBloomPass(
      new T.Vector2(window.innerWidth, window.innerHeight),
      opts.strength !== undefined ? opts.strength : 0.16,
      opts.radius !== undefined ? opts.radius : 0.35,
      opts.threshold !== undefined ? opts.threshold : 0.92
    );
    composer.addPass(bloom);

    return {
      enabled: true,
      composer,
      bloom,
      resize: (w, h) => {
        composer.setSize(w, h);
        bloom.setSize(w, h);
      },
      render: () => composer.render()
    };
  }

  window.RailGraphics = {
    createPBRMaterial,
    loadModel,
    initPostProcessing
  };
})();
