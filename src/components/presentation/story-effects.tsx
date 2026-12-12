import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { Effect, BlendFunction } from "postprocessing";
import { Uniform } from "three";
/** Small directional shutter blur, restricted to the launch; no full-screen trails. */
export class LaunchBlur extends Effect {
  constructor() {
    super(
      "LaunchBlur",
      `uniform float amount; void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) { vec2 offset = vec2(amount * 0.004, 0.0); vec4 blurred = (texture2D(inputBuffer, uv-offset*2.0)+texture2D(inputBuffer,uv-offset)+inputColor+texture2D(inputBuffer,uv+offset)+texture2D(inputBuffer,uv+offset*2.0))/5.0; outputColor = mix(inputColor, blurred, amount); }`,
      { blendFunction: BlendFunction.NORMAL, uniforms: new Map([["amount", new Uniform(0)]]) },
    );
  }
}
export function StoryEffects({ blur }: { blur: LaunchBlur }) {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom intensity={0.3} luminanceThreshold={1.1} luminanceSmoothing={0.3} mipmapBlur />
      <Vignette darkness={0.12} offset={0.35} />
      <primitive object={blur} />
    </EffectComposer>
  );
}
