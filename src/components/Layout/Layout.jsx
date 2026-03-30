import { Outlet, useNavigation } from "react-router";
import Header from "../Header/Header.jsx";
import Footer from "../Footer/Footer.jsx";
import "./Layout.css";

function Layout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";
  return (
    <>
      <Header />
      {isLoading && <div className="loading-bar"></div>}
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export default Layout;
