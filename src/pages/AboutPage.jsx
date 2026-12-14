
import Feature from '../components/Feature'
import Footer from '../components/Footer'

export default function AboutPage() {
    return (
        <>
            <section className="section">
                <div className="container">
                    <div className="section-head">
                        <span className="eyebrow">About MamaCare</span>
                        <h2>More confidence. More connection.</h2>
                        <p>
                            MamaCare brings practical pregnancy tools and
                            care-team communication together in one
                            supportive digital space.
                        </p>
                    </div>

                    <div className="cards">
                        <Feature
                            icon="♡"
                            title="Mother-first support"
                            text="A private home for pregnancy milestones, appointments, and personal care information."
                        />

                        <Feature
                            icon="✚"
                            title="Care-team connection"
                            text="Connect with participating healthcare professionals and keep conversations organized."
                        />

                        <Feature
                            icon="⌁"
                            title="Useful information"
                            text="Explore educational resources and prepare questions to discuss with your clinician."
                        />
                    </div>
                </div>
            </section>

            <Footer />
        </>
    )
}
