export default function Avatar({ name, url, size = 48 }) {
  const initial = Array.from((name || '?').trim())[0]?.toUpperCase() ?? '?'
  const box = { width: size, height: size }

  if (url) {
    return (
      <img
        src={url}
        alt=""
        loading="lazy"
        className="shrink-0 rounded-full object-cover"
        style={box}
      />
    )
  }
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700"
      style={{ ...box, fontSize: size / 2.2 }}
    >
      {initial}
    </div>
  )
}