const Prescription = require("./prescription.model");
const Consultation = require("../consultation/consultstion.model");
const Doctor = require("../doctors/doctor.model");
const User = require("../users/user.model");
const ejs = require("ejs");
const path = require("path");
const puppeteer = require("puppeteer");

/* ---------------------------------------------------
   CREATE PRESCRIPTION
--------------------------------------------------- */
exports.createPrescription = async (req, res) => {
    try {
        const { consultationId, doctorId, content, attachments } = req.body;

        // Validate consultation exists
        const consultation = await Consultation.findByPk(consultationId);
        if (!consultation) {
            return res.status(404).json({ message: "Consultation not found" });
        }

        // Validate doctor
        const doctor = await Doctor.findByPk(doctorId);
        if (!doctor) {
            return res.status(404).json({ message: "Doctor not found" });
        }

        const prescription = await Prescription.create({
            consultationId,
            doctorId,
            content,
            attachments,
        });

        return res.status(201).json({
            message: "Prescription created successfully",
            data: prescription,
        });

    } catch (err) {
        console.error("Prescription Error:", err);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};


/* ---------------------------------------------------
   GET PRESCRIPTION BY ID
--------------------------------------------------- */
exports.getPrescription = async (req, res) => {
    try {
        const { id } = req.params;

        const prescription = await Prescription.findByPk(id, {
            include: [
                { model: Consultation, as: "consultation" },
                { model: Doctor, as: "doctor" },
            ],
        });

        if (!prescription) {
            return res.status(404).json({ message: "Prescription not found" });
        }

        return res.json(prescription);

    } catch (err) {
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};


/* ---------------------------------------------------
   GET PRESCRIPTIONS FOR PATIENT
--------------------------------------------------- */
exports.getPatientPrescriptions = async (req, res) => {
    try {
        const { patientId } = req.params;

        const prescriptions = await Prescription.findAll({
            include: [
                {
                    model: Consultation,
                    as: "consultation",
                    where: { patientId },
                },
                {
                    model: Doctor,
                    as: "doctor",
                    include: [{ model: User, as: "user" }]
                }
            ],
        });

        return res.json(prescriptions);

    } catch (err) {
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};


/* ---------------------------------------------------
   DOWNLOAD PRESCRIPTION PDF (EJS TEMPLATE)
--------------------------------------------------- */
exports.downloadPrescriptionPDF = async (req, res) => {
    try {
        const { id } = req.params;

        // Load DB
        // const Prescription = require("../prescriptions/prescription.model");
        // const prescription = await Prescription.findByPk(id);


        const detailedPrescription = {
            id: 10,
            consultationId: 55,
            doctorId: 3,

            // Patient Info
            patientName: "Rohit Sharma",
            patientAge: 32,
            patientGender: "Male",

            // Prescription content
            content: {
                medicines: [
                    {
                        name: "Paracetamol 500mg",
                        dosage: "1 Tablet",
                        frequency: "Twice a day",
                        duration: "5 Days",
                        notes: "After food"
                    },
                    {
                        name: "Azithromycin 250mg",
                        dosage: "1 Tablet",
                        frequency: "Once a day",
                        duration: "3 Days",
                        notes: "Morning only"
                    },
                    {
                        name: "Pantoprazole 40mg",
                        dosage: "1 Tablet",
                        frequency: "Once a day",
                        duration: "7 Days",
                        notes: "Before breakfast"
                    }
                ]
            },

            // Attachments (PDF/Image URLs)
            attachments: [
              
            ]
        };


        // if (!prescription) {
        //     return res.status(404).json({ message: "Prescription not found" });
        // }

        // Render EJS → HTML
const templatePath = path.join(__dirname, "../../views/prescription.ejs");

        const html = await ejs.renderFile(templatePath, {
            detailedPrescription
        });

        // Launch headless browser
        const browser = await puppeteer.launch({
            headless: true,
            args: ["--no-sandbox"]
        });

        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: "networkidle0" });

        const pdfBuffer = await page.pdf({
            format: "A4",
            printBackground: true,
        });

        await browser.close();

        res.set({
            "Content-Type": "application/pdf",
            "Content-Length": pdfBuffer.length,
            "Content-Disposition": `attachment; filename=prescription_${id}.pdf`
        });

        return res.send(pdfBuffer);

    } catch (err) {
        console.error("PDF Error:", err);
        res.status(500).json({ message: "Failed to generate PDF", error: err.message });
    }
};