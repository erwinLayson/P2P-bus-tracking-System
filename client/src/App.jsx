import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom"

// Context Providers
import { SocketProvider, DriverAuthProvider, AdminAuthProvider, ThemeProvider, ToastProvider } from "./context"

// Components
import { Sidebar } from "./components"

// Pages
import { 
  PassengerDashboard, 
  DriverLogin, 
  DriverDashboard, 
  RouteManager,
  AdminLogin,
  AdminDashboard,
  DriverManagement,
  BusManagement
} from "./pages"

// Layout component with Navbar
function AppLayout({ children }) {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300">
      {!isAdminRoute && <Sidebar />}
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AdminAuthProvider>
          <DriverAuthProvider>
            <SocketProvider>
              <Router>
                <AppLayout>
                  <Routes>
                    {/* Passenger Routes */}
                    <Route path="/" element={<PassengerDashboard />} />
                    
                    {/* Driver Routes */}
                    <Route path="/driver/login" element={<DriverLogin />} />
                    <Route path="/driver/dashboard" element={<DriverDashboard />} />
                    <Route path="/driver/routes" element={<RouteManager />} />
                    
                    {/* Admin Routes */}
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/drivers" element={<DriverManagement />} />
                    <Route path="/admin/buses" element={<BusManagement />} />
                  </Routes>
                </AppLayout>
              </Router>
            </SocketProvider>
          </DriverAuthProvider>
        </AdminAuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}