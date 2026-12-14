
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

const helpGuides = {
    mother: [
        ['Overview', 'View a summary of your pregnancy-care activities.'],
        ['Pregnancy tracker', 'Check your pregnancy progress and updates.'],
        ['Find a doctor', 'Browse available doctors.'],
        ['Appointments', 'View and manage your appointments.'],
        ['Messages', 'Communicate with your doctor.'],
        ['Daily routine', 'Follow your daily care activities.'],
        ['Health records', 'View your saved health information.'],
        ['Health tips', 'Read useful pregnancy-care information.'],
        ['Promotions', 'View available health-care offers.'],
        ['My profile', 'View and update your account information.'],
    ],

    doctor: [
        ['Overview', 'View your doctor dashboard summary.'],
        ['My patients', 'View your assigned patients.'],
        ['Appointments', 'Review and manage appointments.'],
        ['Messages', 'Communicate with your patients.'],
        ['Care plans', 'Manage patient care plans.'],
        ['My schedule', 'Manage your availability.'],
        ['My profile', 'Update your professional information.'],
    ],

    admin: [
        ['Overview', 'View MamaCare activities.'],
        ['Mothers', 'View registered mothers.'],
        ['Doctors', 'Review and manage doctor accounts.'],
        ['Admins', 'View administrator accounts.'],
        ['Appointments', 'Monitor appointments.'],
        ['Support inbox', 'Review support records.'],
        ['Promotions', 'Manage promotions.'],
        ['Reports', 'Review website reports.'],
        ['Settings', 'Manage administrative settings.'],
    ],
}

export default function HelpPage({ role }) {
    const instructions = helpGuides[role] || []

    return (
        <div className="min-w-0 bg-white p-2 text-black sm:p-6">

            <Link
                to={`/${role}`}
                className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-[#c45d7c] hover:text-[#a83f60]"
            >
                <ArrowLeft size={18} />
                Back to dashboard
            </Link>

            <div className="mb-8">
                <p className="mb-2 text-sm font-bold uppercase tracking-wider text-[#c45d7c]">
                    MamaCare Support
                </p>

                <h1 className="text-3xl font-extrabold">
                    MamaCare User Guide
                </h1>

                <p className="mt-3 text-gray-500">
                    Welcome! Here is a simple guide to using your {role} workspace.
                </p>
            </div>

            <div className="mb-6 rounded-xl border border-[#f1d5dd] bg-[#fff0f4] p-5">
                <h2 className="font-extrabold">
                    Welcome to MamaCare!
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                    This guide explains the different sections of your dashboard
                    and how to use them.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                {instructions.map(([title, description], index) => (
                    <div
                        key={title}
                        className="rounded-xl border border-[#f1d5dd] bg-white p-5 transition-shadow hover:shadow-md"
                    >
                        <div className="mb-3 flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f8dce5] font-bold text-[#b74768]">
                                {index + 1}
                            </span>

                            <h2 className="font-extrabold">
                                {title}
                            </h2>
                        </div>

                        <p className="text-sm leading-6 text-gray-600">
                            {description}
                        </p>
                    </div>
                ))}
            </div>

            <div className="mt-8 rounded-xl border border-[#f1d5dd] p-5">
                <h2 className="font-extrabold">
                    Need additional assistance?
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                    If you experience difficulties using MamaCare, contact
                    your administrator for assistance.
                </p>
            </div>

        </div>
    )
}
