import { Link } from 'react-router-dom'

export default function Brand() {
  return (
    <Link className="inline-flex shrink-0 items-center gap-2.5 font-['Manrope',sans-serif] text-lg font-extrabold tracking-tight text-[#35443c]" to="/">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f8e7eb] text-xl text-[#c96e93]">♡</span>
      <span>
        Mama<span className="text-[#c96e93]">Care</span>
      </span>
    </Link>
  )
}
