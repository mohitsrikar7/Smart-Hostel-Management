namespace SmartHostel.Api.Models;

public sealed class Payment
{
    public int PaymentId { get; init; }
    public int StudentId { get; init; }
    public string StudentName { get; init; } = string.Empty;
    public DateTime BillingMonth { get; init; }
    public decimal AmountDue { get; init; }
    public decimal AmountPaid { get; init; }
    public decimal BalanceAfterPayment { get; init; }
    public string PaymentMethod { get; init; } = string.Empty;
    public string PaymentStatus { get; init; } = string.Empty;
    public string? ReceiptNumber { get; init; }
    public DateTime? PaidOn { get; init; }
}
