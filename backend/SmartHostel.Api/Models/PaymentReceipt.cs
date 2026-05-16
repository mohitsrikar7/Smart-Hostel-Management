namespace SmartHostel.Api.Models;

public sealed class PaymentReceipt
{
    public string ReceiptNumber { get; init; } = string.Empty;
    public string StudentName { get; init; } = string.Empty;
    public string EnrollmentNo { get; init; } = string.Empty;
    public string BillingMonth { get; init; } = string.Empty;
    public decimal AmountDue { get; init; }
    public decimal AmountPaid { get; init; }
    public decimal Balance { get; init; }
    public string PaymentMethod { get; init; } = string.Empty;
    public string PaidOn { get; init; } = string.Empty;
}
