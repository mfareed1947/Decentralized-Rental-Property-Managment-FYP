import React from "react";
import logoipsum from "../company logos/logoipsum.png";
import logoipsum1 from "../company logos/logoipsum1.png";
import logoipsum2 from "../company logos/logoipsum2.png";
import logoipsum3 from "../company logos/logoipsum3.png";
import logoipsum4 from "../company logos/logoipsum4.png";
import logoipsum5 from "../company logos/logoipsum5.png";
import logoipsum6 from "../company logos/logoipsum6.png";
import logoipsum7 from "../company logos/logoipsum7.png";
import logoipsum8 from "../company logos/logoipsum8.png";
import logoipsum9 from "../company logos/logoipsum9.png";
import logoipsum10 from "../company logos/logoipsum10.png";
import logoipsum11 from "../company logos/logoipsum11.png";

const logos = [
  logoipsum, logoipsum1, logoipsum2, logoipsum3,
  logoipsum4, logoipsum5, logoipsum6, logoipsum7,
  logoipsum8, logoipsum9, logoipsum10, logoipsum11
];

const TrustedPartners = () => {
  return (
    <section className="py-16 mb-20">
      <div className="mx-auto text-center">

        {/* Text */}
        <p className="text-sm sm:text-base text-gray-500 mb-12">
          We work with 100+ companies to provide the best real estate.
        </p>

        {/* Logos Grid */}
        <div className="
          grid grid-cols-2
          sm:grid-cols-3
          md:grid-cols-4
          lg:grid-cols-6
          gap-y-10 gap-x-8
          place-items-center
        ">
          {logos.map((logo, index) => (
            <img
              key={index}
              src={logo}
              alt={`Partner ${index + 1}`}
              className="
                w-[120px]
                lg:w-[200px]
                opacity-110
                transition duration-300
                hover:opacity-100
                hover:scale-105
              "
            />
          ))}
        </div>

      </div>
    </section>
  );
};

export default TrustedPartners;
