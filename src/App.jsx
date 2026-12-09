import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";



function App() {
    return (
    <AuthProvider>
        <CartProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </CartProvider>
    </AuthProvider>
    );
}

export default App;