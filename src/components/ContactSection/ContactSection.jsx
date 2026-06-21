import { useState } from 'react';

export default function ContactSection() {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        date: '',
        service: '',
        message: ''
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Form submitted:', formData);
        // Add your form submission logic here
    };

    return (
        <div className="min-h-screen bg-gray-100 py-16 px-6">
            <div>
                <p className="text-xs tracking-widest uppercase text-gray-600 mb-4">
                    FREE CONSULTATION
                </p>
                <h1 className="text-4xl md:text-5xl leading-tight text-gray-900 mb-20">
                    We Bring Properties and<br />People Together
                </h1>
                <div className="grid lg:grid-cols-2">

                    {/* Form Section */}
                    <div className="bg-white p-10 rounded-l-lg">




                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* First Name and Last Name */}
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-brand mb-2">
                                        FIRST NAME *
                                    </label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        placeholder="John"
                                        required
                                        className="w-full px-2 py-3 border-b border-gray-300 rounded focus:outline-none focus:border-gray-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-brand mb-2">
                                        LAST NAME *
                                    </label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        placeholder="Doe"
                                        required
                                        className="w-full px-2 py-3 border-b border-gray-300 rounded focus:outline-none focus:border-gray-500"
                                    />
                                </div>
                            </div>

                            {/* Phone and Email */}
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-brand mb-2">
                                        PHONE *
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="+1 (234) 567 890"
                                        required
                                        className="w-full px-2 py-3 border-b border-gray-300 rounded focus:outline-none focus:border-gray-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-brand mb-2">
                                        EMAIL *
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="example@mail.com"
                                        required
                                        className="w-full px-2 py-3 border-b border-gray-300 rounded focus:outline-none focus:border-gray-500"
                                    />
                                </div>
                            </div>

                            {/* Date and Service */}
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-brand mb-2">
                                        CHOOSE DATE *
                                    </label>
                                    <input
                                        type="date"
                                        name="date"
                                        value={formData.date}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-2 py-3 border-b border-gray-300 rounded focus:outline-none focus:border-gray-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-brand mb-2">
                                        SELECT SERVICE *
                                    </label>
                                    <select
                                        name="service"
                                        value={formData.service}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-2 py-3 border-b border-gray-300 rounded focus:outline-none focus:border-gray-500 bg-white"
                                    >
                                        <option value="">Select here</option>
                                        <option value="buying">Property Buying</option>
                                        <option value="selling">Property Selling</option>
                                        <option value="rental">Rental & Leasing</option>
                                        <option value="management">Management & Maintenance</option>
                                    </select>
                                </div>
                            </div>

                            {/* Message */}
                            <div>
                                <label className="block text-sm text-brand mb-2">
                                    MESSAGE *
                                </label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    placeholder="Hello there!"
                                    required
                                    rows="4"
                                    className="w-full px-2 py-3 border-b border-gray-300 rounded focus:outline-none focus:border-gray-500 resize-none"
                                />
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                className="w-full bg-amber-900 text-white py-2 rounded hover:bg-amber-800 transition-colors"
                            >
                                SUBMIT FORM
                            </button>
                        </form>
                    </div>

                    {/* Map Section */}
                    <div className="bg-white rounded-r-lg overflow-hidden shadow-lg">
                        <div className="relative h-full min-h-[600px]">
                            {/* Google Maps Embed */}
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2483.2289520869846!2d-0.12174492346734615!3d51.50344097181286!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x487604c7c7eb9be3%3A0x3918653583725b56!2sLondon%20Eye!5e0!3m2!1sen!2s!4v1703001234567!5m2!1sen!2s"
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                className="absolute inset-0"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}