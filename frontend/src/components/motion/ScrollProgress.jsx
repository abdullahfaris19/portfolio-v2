export default function ScrollProgress({
  progress = 0,
}) {
  return (
    <div
      className="global-scroll-progress"
      aria-hidden="true"
    >
      <div
        className="global-scroll-progress-fill"
        style={{
          transform: `scaleX(${progress})`,
        }}
      />
    </div>
  )
}