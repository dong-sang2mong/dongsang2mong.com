import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Project } from "./pages/Project";
import { Gallery } from "./pages/Gallery";
import { Contact } from "./pages/Contact";
import { About } from "./pages/About";
import { Playground } from "./pages/Playground";
import { Admin } from "./pages/Admin";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true,          Component: Home       },
      { path: "project",      Component: Project    },
      { path: "gallery",      Component: Gallery    },
      { path: "contact",      Component: Contact    },
      { path: "about",        Component: About      },
      { path: "playground",   Component: Playground },
    ],
  },
  {
    path: "/admin",
    Component: Admin,
  },
]);
