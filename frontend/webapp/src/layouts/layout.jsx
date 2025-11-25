import '../styles/layout.css'

import { Outlet } from "react-router-dom";
import PageHeader from "../components/page-header";
const Layout = () => {
    return (
        <div>
            <PageHeader />
            <div className="page-container">
                <Outlet/>
            </div>
        </div>
    );
};

export default Layout;