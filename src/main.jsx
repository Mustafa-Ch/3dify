import { createRoot } from 'react-dom/client'
import './index.css'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './Layout.jsx';
import Home from './pages/Home.jsx';
import UploadPage from './pages/MultiUploadPage.jsx';
import ViewerPage from './components/ViewverPage.jsx';

const router = createBrowserRouter([
    {
        path: "",
        element: <Layout />,
        children: [
            {
                path: "",
                element: <Home />
            },
            {
                path: "/upload",
                element: <UploadPage/>
            },
            {
                path: "/viewer",
                element: <ViewerPage/>
            },

        ]
    }
])

createRoot(document.getElementById('root')).render(
    <RouterProvider router={router} />
)
