import React from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Statistics from "./components/Statistics";
import About from "./components/About";
import Services from "./components/Services";
import Properties from "./components/Properties";
// import './App.css';
import { AppRoutes } from "./routes/Routes";
import { Toaster } from "react-hot-toast";
import { WalletProvider } from "./context/WalletContext";

function App() {
  return (
    <WalletProvider>
      <div className="App">
        <Toaster position="top-center" reverseOrder={false} />

        {/* <Header /> */}
        {/* <Hero />
        <About />
        <Statistics />
        <Services />
        <Properties /> */}
        <AppRoutes />
      </div>
    </WalletProvider>
  );
}

export default App;
