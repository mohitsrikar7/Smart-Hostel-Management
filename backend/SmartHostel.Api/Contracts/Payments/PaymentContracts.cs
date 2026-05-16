using System.ComponentModel.DataAnnotations;

namespace SmartHostel.Api.Contracts.Payments;

public sealed class UpsertPaymentRequest
{
    [Required]
    public int StudentId { get; init; }

    [Required]
    public DateTime BillingMonth { get; init; }

    [Range(0, double.MaxValue)]
    public decimal AmountDue { get; init; }

    [Range(0, double.MaxValue)]
    public decimal AmountPaid { get; init; }

    [Required]
    public string PaymentMethod { get; init; } = "UPI";

    public string? ReceiptNumber { get; init; }
}
