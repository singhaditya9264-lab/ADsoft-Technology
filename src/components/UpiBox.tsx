import Image from 'next/image'

export default function UpiBox({ upiId, qrUrl }: { upiId: string; qrUrl: string }) {
  return (
    <div className="card upi">
      <Image src={qrUrl || '/upi-qr-placeholder.svg'} alt="Company UPI QR code" width={200} height={200} unoptimized />
      <div>
        <p className="muted">Pay to this UPI ID</p>
        <p className="upi-id">{upiId || 'UPI ID will be added soon'}</p>
        <p className="muted small">
          After paying, fill the form below with the amount, transaction ID, date and a screenshot. Your payment is
          checked manually by our team.
        </p>
      </div>
    </div>
  )
}
