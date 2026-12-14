
import { useState } from 'react'
import { Mail, Phone, MapPin } from 'lucide-react'
import Footer from '../components/Footer'
import { createContactMessage } from '../data/firestore'

export default function ContactPage() {
    const [form, setForm] = useState({
        name: '',
        email: '',
        message: ''
    })
    const [sent, setSent] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    function handleChange(event) {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        })
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setBusy(true)
        setError('')
        setSent(false)
        try {
            await createContactMessage(form)
            setSent(true)
            setForm({
                name: '',
                email: '',
                message: ''
            })
        } catch (submitError) {
            setError(submitError.message || 'Unable to send your message. Please try again.')
        } finally {
            setBusy(false)
        }
    }

    return (
        <>
            <section className="section">
                <div className="container">

                    <div className="section-head">
                        <span className="eyebrow">Contact Us</span>
                        <h2>We are here to help.</h2>
                        <p>
                            Have questions about MamaCare?
                            Get in touch with our team.
                        </p>
                    </div>

                    <div className="grid gap-10 md:grid-cols-2">

                        <div className="space-y-6">

                            <div className="flex items-center gap-4">
                                <Mail className="text-[#c96e93]" />
                                <div>
                                    <h3 className="font-bold">Email</h3>
                                    <p className="text-sm text-[#75817b]">
                                        Contact us through your support email.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <Phone className="text-[#c96e93]" />
                                <div>
                                    <h3 className="font-bold">Phone</h3>
                                    <p className="text-sm text-[#75817b]">
                                        Contact our support team.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <MapPin className="text-[#c96e93]" />
                                <div>
                                    <h3 className="font-bold">Location</h3>
                                    <p className="text-sm text-[#75817b]">
                                        Kwara State, Nigeria.
                                    </p>
                                </div>
                            </div>

                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="auth-card space-y-4"
                        >
                            {sent && (
                                <div className="rounded-xl bg-[#e6f4e9] p-3 text-sm text-[#376b46]" role="status">
                                    Thank you. Your message was sent to the MamaCare team.
                                </div>
                            )}
                            {error && (
                                <div className="notice" role="alert">
                                    {error}
                                </div>
                            )}
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Your name"
                                className="w-full rounded-lg border p-3"
                                required
                            />

                            <input
                                name="email"
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="Your email"
                                className="w-full rounded-lg border p-3"
                                required
                            />

                            <textarea
                                name="message"
                                value={form.message}
                                onChange={handleChange}
                                placeholder="Your message"
                                className="w-full rounded-lg border p-3"
                                rows="5"
                                required
                            />

                            <button
                                type="submit"
                                className="btn btn-primary w-full"
                                disabled={busy}
                            >
                                {busy ? 'Sending…' : 'Send Message'}
                            </button>

                        </form>

                    </div>
                </div>
            </section>

            <Footer />
        </>
    )
}
