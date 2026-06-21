import React from "react";
import "./About.css";
import { FaArrowRight } from "react-icons/fa";
import TrustedClients from "./TrustedClients/TrustedClients";

const About = ({ content }) => {
  return (
    <section className="about">
      <div className="container">
        <div className="about-content">
          <h2>{content?.subHeading}</h2>
          <p className="about-subtitle">{content?.heading}</p>
          <p className="about-description">{content?.description}</p>
          <div className="trusted-section">
            <h3>{/* <TrustedClients /> */}</h3>
            {/* <a href="#learn-more" className="learn-more-link gap-4 ">
              LEARN MORE <FaArrowRight></FaArrowRight>
            </a> */}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
