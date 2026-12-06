export interface WebGLCapabilities {
  hasWebGL: boolean;
  isSoftwareGl: boolean;
  isMobile: boolean;
  prefersReducedMotion: boolean;
}

let cachedCapabilities: WebGLCapabilities | null = null;

export function getWebGLCapabilities(): WebGLCapabilities {
  if (cachedCapabilities) return cachedCapabilities;

  if (typeof window === 'undefined') {
    return {
      hasWebGL: false,
      isSoftwareGl: true,
      isMobile: false,
      prefersReducedMotion: false,
    };
  }

  const prefersReducedMotion =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const isMobile =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    ) || window.innerWidth < 768;

  let hasWebGL = false;
  let isSoftwareGl = false;

  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);

    if (gl) {
      hasWebGL = true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) ?? '');
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    hasWebGL = false;
    isSoftwareGl = true;
  }

  cachedCapabilities = {
    hasWebGL,
    isSoftwareGl,
    isMobile,
    prefersReducedMotion,
  };
  return cachedCapabilities;
}

export function triggerHaptic(pattern: number | number[] = 15): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore on unsupported browsers
    }
  }
}
