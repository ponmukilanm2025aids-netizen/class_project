import { Link, Outlet } from "react-router-dom";

function Admin() {
    return (
        <div>
            <nav>
                <Link to={"/adminlayout/admindashboard"}>Dashboard</Link>
                <Link to={"/adminlayout/userDetails"}>Userdetails</Link>
                <Link to={"/adminlayout/settings"}>Settings</Link>
                <Link
 to="/team"
  className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 transition hover:bg-blue-50 hover:text-blue-600"
>
  <span>👥</span>
  <span>Teams</span>
</Link>
            </nav>
            <Outlet/>
        </div>
      );
}

export default Admin ;
