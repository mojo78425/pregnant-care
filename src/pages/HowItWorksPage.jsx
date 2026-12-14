
import Feature from '../components/Feature'
import Footer from '../components/Footer'

export default function HowItWorksPage() {
    return (
        <>
            <section className="section">
                <div className="container">

                    <div className="section-head">
                        <span className="eyebrow">How MamaCare Works</span>
                        <h2>Three simple steps to get started</h2>
                        <p>
                            Getting started with MamaCare is simple.
                            Create your account and stay connected with your care team.
                        </p>
                    </div>

                    <div className="cards">

                        <Feature
                            icon="01"
                            title="Create your account"
                            text="Register as a mother or healthcare provider using your email."
                        />

                        <Feature
                            icon="02"
                            title="Set up your care space"
                            text="Add your profile information and complete your account setup."
                        />

                        <Feature
                            icon="03"
                            title="Stay connected"
                            text="Use your dashboard to manage appointments, care plans and messages."
                        />

                    </div>

                    <div className="cta mt-11">
                        <div>
                            <h2>Your care journey starts here.</h2>
                            <p>Sign in or create an account to access MamaCare.</p>
                        </div>

                        <a href="/login" className="btn btn-light">
                            Open the portal
                        </a>
                    </div>

                </div>
            </section>

            <Footer />
        </>
    )
}
