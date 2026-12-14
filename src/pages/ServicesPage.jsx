
import Feature from '../components/Feature'
import Footer from '../components/Footer'

export default function ServicesPage() {
    return (
        <>
            <section className="section soft-section">
                <div className="container">

                    <div className="section-head">
                        <span className="eyebrow">Our Services</span>
                        <h2>Support for the whole journey</h2>
                        <p>
                            Tools designed to help mothers and care teams
                            stay organized and connected.
                        </p>
                    </div>

                    <div className="cards">

                        <Feature
                            icon="◷"
                            title="Pregnancy tracker"
                            text="Keep your due-date information together and discuss estimates with your clinician."
                        />

                        <Feature
                            icon="♧"
                            title="Care plans"
                            text="Review guidance shared with you by your healthcare provider."
                        />

                        <Feature
                            icon="☏"
                            title="Doctor appointments"
                            text="Request appointments and keep visit details in one place."
                        />

                        <Feature
                            icon="♡"
                            title="Messages"
                            text="Send and receive messages from connected care providers."
                        />

                        <Feature
                            icon="✧"
                            title="Health education"
                            text="Read general information and prepare for conversations with your care team."
                        />

                        <Feature
                            icon="⌂"
                            title="Private health records"
                            text="Store personal documents in your private account."
                        />

                    </div>
                </div>
            </section>

            <Footer />
        </>
    )
}
