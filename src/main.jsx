// Point d'entrée principal de l'application React Hax-ISA
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from 'react-query'
import { HelmetProvider } from 'react-helmet-async'
import { ToastContainer } from 'react-toastify'

import App from './App'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'

// Styles globaux
import './styles/globals.css'
import './styles/variables.css'
import 'react-toastify/dist/ReactToastify.css'

// Client React Query pour la gestion du cache API
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,   // Cache de 5 minutes
      cacheTime: 1000 * 60 * 10,  // Durée de vie du cache : 10 minutes
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <CartProvider>
              <App />
              {/* Conteneur pour les notifications toast */}
              <ToastContainer
                position="top-right"
                autoClose={4000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                pauseOnHover
                theme="dark"
                toastStyle={{
                  background: '#1A1A1A',
                  color: '#F5F0E8',
                  border: '1px solid #C8A84B',
                  fontFamily: "'Barlow', sans-serif",
                }}
              />
            </CartProvider>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </HelmetProvider>
  </React.StrictMode>
)
