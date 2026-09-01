
export default function SceneImage({ src, height }) {
  const style = height ? { height } : undefined;

  return <img className="scene-image" src={src} alt="" aria-hidden="true" style={style} />;
}
