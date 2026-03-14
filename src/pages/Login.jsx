import { useNavigate } from 'react-router-dom'

export default function Login() {
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    navigate('/inventory'); // Send user to dashboard on click
  };

  return (
    <div className="bg-slate-900 h-screen w-full flex items-center justify-center p-4 fixed inset-0">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-gray-100 p-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-blue-50 text-blue-900 rounded-full flex items-center justify-center text-2xl mb-4">
            <i className="fa-solid fa-satellite-dish"></i>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 text-center leading-tight">Drone Dashboard<br />Login</h1>
        </div>

        <form className="space-y-5" onSubmit={handleLogin}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <i className="fa-regular fa-user"></i>
              </div>
              <input type="text" className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-blue-900 focus:border-blue-900 text-sm placeholder-gray-400" placeholder="Enter your username" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <i className="fa-solid fa-lock"></i>
              </div>
              <input type="password" className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-blue-900 focus:border-blue-900 text-sm placeholder-gray-400" placeholder="Enter your password" />
            </div>
          </div>
          <button type="submit" className="w-full bg-slate-900 text-white font-semibold py-3 rounded-lg hover:bg-slate-800 transition duration-200 mt-6">
            SIGN IN
          </button>
        </form>
      </div>
    </div>
  )
}
