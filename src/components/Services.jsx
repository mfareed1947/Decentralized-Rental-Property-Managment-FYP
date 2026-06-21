import React from "react";
import "./Services.css";
import { FaArrowRight } from "react-icons/fa";

const Services = ({ content }) => {
  return (
    <section className="services">
      <div className="container">
        <h4 className="heading">OUR SERVICES</h4>
        <h2 className="services-title">
          Turning Listings into <br /> Possibilities
        </h2>
        <div className="services-grid">
          {content?.map((service, index) => (
            <div key={index} className="service-item">
              <div className="service-header">
                <span className="service-number">{service.number}</span>
                <h3 className="service-title">{service.title}</h3>
              </div>
              <p className="service-description">{service.description}</p>
              <button href="#learn-more" className="service-link flex gap-6">
                {service.link}
                {/* <i class="fa-solid fa-arrow-right-long"></i> */}
                <FaArrowRight></FaArrowRight>
              </button>
              {index < content.length - 1 && <div className="divider"></div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
