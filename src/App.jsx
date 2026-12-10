import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";



function App() {
    return (
        <NotificationProvider>
            <AuthProvider>
                <CartProvider>
                    <BrowserRouter>
                        <AppRoutes />
                    </BrowserRouter>
                </CartProvider>
            </AuthProvider>
        </NotificationProvider>

    );
}

export default App;