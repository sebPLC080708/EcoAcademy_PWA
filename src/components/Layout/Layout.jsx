import { Outlet, useNavigation, useMatches } from "react-router";
import Header from "../Header/Header.jsx";
import Footer from "../Footer/Footer.jsx";
import "./Layout.css";

function Layout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";
  const matches = useMatches();
  // If any active route sets hideFooter:true in its handle, suppress the footer
  const hideFooter = matches.some((m) => m.handle?.hideFooter);

  return (
    <>
      <Header />
      {isLoading && <div className="loading-bar"></div>}
      <main>
        <Outlet />
      </main>
      {!hideFooter && <Footer />}
    </>
  );
}

export default Layout;
