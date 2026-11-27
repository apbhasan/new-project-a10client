import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import RootLayout from "./layouts/RootLayout";
import Home from "./components/Home/Home";
import NotFound from "./components/NotFound/NotFound";
import PrivateRoute from "./components/PrivateRoute";
import Loader from "./components/shared/Loader";

// Pages other than Home load on demand to keep the first load small.
const AllProducts = lazy(() => import("./components/AllProducts/AllProducts"));
const AddArtwork = lazy(() => import("./components/AddArtwork/AddArtwork"));
const MyGallery = lazy(() => import("./components/MyGallery/MyGallery"));
const Favorites = lazy(() => import("./components/Favorites/Favorites"));
const ArtworkDetails = lazy(() => import("./components/ArtworkDetails/ArtworkDetails"));
const ArtistPage = lazy(() => import("./components/ArtistPage/ArtistPage"));
const Login = lazy(() => import("./components/Login/Login"));
const Register = lazy(() => import("./components/Register/Register"));

const page = (element) => <Suspense fallback={<Loader />}>{element}</Suspense>;
const privatePage = (element) => page(<PrivateRoute>{element}</PrivateRoute>);

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <NotFound />,
    children: [
      { index: true, element: <Home /> },
      { path: "explore", element: page(<AllProducts />) },
      { path: "artworks/:id", element: page(<ArtworkDetails />) },
      { path: "artists/:email", element: page(<ArtistPage />) },
      { path: "add-artwork", element: privatePage(<AddArtwork />) },
      { path: "my-gallery", element: privatePage(<MyGallery />) },
      { path: "favorites", element: privatePage(<Favorites />) },
      { path: "login", element: page(<Login />) },
      { path: "register", element: page(<Register />) },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
