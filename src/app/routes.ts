import { createBrowserRouter, redirect } from "react-router";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { CalendarPage } from "./pages/Calendar";
import { Work } from "./pages/Work";
import { WorkDetail } from "./pages/WorkDetail";
import { Project } from "./pages/Project";
import { Gallery } from "./pages/Gallery";
import { Contact } from "./pages/Contact";
import { About } from "./pages/About";
import { Playground } from "./pages/Playground";
import { Admin } from "./pages/Admin";
import { Friend } from "./pages/Friend";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true,        Component: Home         },
      { path: "blog/*",     loader: () => redirect("/playground") },
      { path: "calendar",   Component: CalendarPage },
      { path: "work",       Component: Work         },
      { path: "work/:id",   Component: WorkDetail   },
      { path: "project",    Component: Project      },
      { path: "gallery",    Component: Gallery      },
      { path: "contact",    Component: Contact      },
      { path: "about",      Component: About        },
      { path: "playground", Component: Playground   },
      // 상헌·동현 전용 — 성현이 플래너 진행상황/응원. nav에는 노출하지 않음(직접 URL로만 접근).
      { path: "friend",     Component: Friend       },
    ],
  },
  {
    path: "/admin",
    Component: Admin,
  },
]);
