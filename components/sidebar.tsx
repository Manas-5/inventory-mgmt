import { BarChart3, Package, Plus, Settings } from "lucide-react";
import Link from "next/link";
import SidebarUser from "./sidebar-user";


// this is the sidebar component that will be used in the dashboard layout. It will contain links to the different pages in the dashboard, as well as a user button that will allow the user to sign out of their account. The sidebar will also highlight the current page that the user is on, so that they can easily navigate to other pages in the dashboard.
export default function Sidebar({
  currentPath = "/dashboard",
}: {
  currentPath: string;
}) {

    //to render the links, a list needs to be created with the link name and the path. Then, we can map over the list to render the links. The current path can be used to highlight the active link.
  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
    { name: "Inventory", href: "/inventory", icon: Package },
    { name: "Add Product", href: "/add-product", icon: Plus },
    { name: "Settings", href: "/settings", icon: Settings },
  ];
  return (
    <div className="fixed left-0 top-0 bg-gray-900 text-white w-64 min-h-screen p-6 z-10">
      <div className="mb-8">
        <div className="flex items-center space-x-2 mb-4">
          <BarChart3 className="w-7 h-7" />
          <span className="text-lg font-semibold">Inventory App</span>
        </div>
      </div>

      <nav className="space-y-1">
        <div className="text-sm font-semibold text-gray-400 uppercase">
          Inventory
        </div>
        {navigation.map((item, key) => {
          const IconComponent = item.icon;
          const isActive = currentPath === item.href;
          return (
            <Link
              href={item.href}
              key={key}
              className={`flex items-center space-x-3 py-2 px-3 rounded-lg ${
                isActive
                  ? "bg-purple-100 text-gray-800"
                  : "hover:bg-gray-800 text-gray-300"
              }`}
            >
              <IconComponent className="w-5 h-5" />
              <span className="text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-700">
        <div className="flex items-center justify-between">
          <SidebarUser />
        </div>
      </div>
    </div>
  );
}