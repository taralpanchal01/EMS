

const LoginLeftSide = ({
  title = "Employee\nManagement System",
  subtitle = "Streamline your workforce operations, track attendance, manage payroll, and empower your team securely."
}) => {
  return (
    <div className="flex flex-col justify-center w-full lg:w-1/2 min-h-screen p-10 md:p-16 lg:p-24 bg-gradient-to-br from-[#2b275e] via-[#1d1a45] to-[#111029]">
      <div className="max-w-lg">
        <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight tracking-tight">
          {typeof title === 'string' ? title.split('\n').map((line, i) => (
            <span key={i} className="block">{line}</span>
          )) : title}
        </h1>
        <p className="text-base lg:text-lg text-slate-300 leading-relaxed max-w-md">
          {subtitle}
        </p>
      </div>
    </div>
  )
}

export default LoginLeftSide