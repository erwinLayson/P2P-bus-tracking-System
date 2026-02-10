export default function Button({label, onClick}) {
  return (
    <button
      className="shadow-lg shadow-blue-500 p-3 rounded-lg font-mono font-bold cursor-pointer"
      onClick={onClick}
    >{label}</button>
  )
};