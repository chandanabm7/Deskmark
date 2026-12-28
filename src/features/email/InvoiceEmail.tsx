import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Preview,
  Row,
  Section,
  Text,
} from '@react-email/components';
import { formatMoney } from '@/lib/money';
import type { InvoiceEmailProps } from './buildEmail';

const FONT = "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif";

const styles = {
  body: { margin: 0, padding: '24px 12px', backgroundColor: '#E4E8EF', fontFamily: FONT, color: '#101828' },
  container: {
    maxWidth: '600px',
    margin: '0 auto',
    backgroundColor: '#FFFFFF',
    border: '1px solid #D0D5DD',
    borderRadius: '10px',
    overflow: 'hidden',
  },
  pad: { padding: '24px 28px' },
  brandRow: { display: 'flex', alignItems: 'center' },
  brandName: { fontSize: '17px', fontWeight: 700, color: '#101828', margin: '0 0 0 10px' },
  heading: { fontSize: '28px', lineHeight: '1.15', fontWeight: 700, margin: '0 0 6px', letterSpacing: '-0.02em' },
  muted: { fontSize: '13px', lineHeight: '1.5', color: '#475467', margin: 0 },
  small: { fontSize: '11px', lineHeight: '1.5', color: '#667085', margin: 0 },
  amountBox: { border: '1px solid #D0D5DD', borderRadius: '8px', padding: '16px 18px', marginTop: '18px', backgroundColor: '#F4F6FA' },
  amountValue: { fontSize: '28px', lineHeight: '1.1', fontWeight: 700, color: '#101828', margin: '3px 0 0', fontVariantNumeric: 'tabular-nums' },
  sectionTitle: { fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' as const, color: '#475467', margin: '0 0 8px' },
  message: { fontSize: '14px', lineHeight: '1.65', whiteSpace: 'pre-wrap' as const, margin: '0 0 18px', color: '#101828' },
  tableHead: { fontSize: '11px', color: '#475467', borderBottom: '1px solid #D0D5DD', padding: '0 0 6px' },
  cell: { fontSize: '13px', padding: '8px 0', borderBottom: '1px solid #EAECF0', color: '#101828', verticalAlign: 'top' as const },
  cellRight: { fontSize: '13px', padding: '8px 0', borderBottom: '1px solid #EAECF0', color: '#101828', textAlign: 'right' as const, verticalAlign: 'top' as const, fontVariantNumeric: 'tabular-nums' },
  totalLabel: { fontSize: '13px', padding: '4px 0', color: '#475467' },
  totalValue: { fontSize: '13px', padding: '4px 0', color: '#101828', textAlign: 'right' as const, fontVariantNumeric: 'tabular-nums' },
  grandLabel: { fontSize: '15px', fontWeight: 700, padding: '8px 0 0', color: '#101828' },
  grandValue: { fontSize: '15px', fontWeight: 700, padding: '8px 0 0', color: '#101828', textAlign: 'right' as const, fontVariantNumeric: 'tabular-nums' },
  footer: { padding: '20px 28px', backgroundColor: '#F4F6FA', borderTop: '1px solid #D0D5DD' },
};

function SummaryRow({ description, quantity, amount }: { description: string; quantity: string; amount: string }) {
  return (
    <Row>
      <Column style={{ width: '72%', paddingRight: '12px' }}>
        <Text style={styles.cell}>{description}</Text>
      </Column>
      <Column style={{ width: '10%' }}>
        <Text style={{ ...styles.cell, textAlign: 'right' as const, fontVariantNumeric: 'tabular-nums' }}>{quantity}</Text>
      </Column>
      <Column style={{ width: '18%' }}>
        <Text style={styles.cellRight}>{amount}</Text>
      </Column>
    </Row>
  );
}

export function InvoiceEmail(props: InvoiceEmailProps) {
  const { doc, reminder, totals } = props;
  const accent = doc.accent || '#1D3557';
  const business = doc.business;
  const title = reminder
    ? doc.type === 'quote'
      ? 'Quotation'
      : 'Payment reminder'
    : doc.type === 'quote'
      ? doc.labels.documentTitle || 'Quotation'
      : doc.status === 'paid'
        ? 'Payment receipt'
        : doc.labels.documentTitle || 'Invoice';

  return (
    <Html lang="en">
      <Head>
        <meta name="color-scheme" content="light dark" />
        <meta name="supported-color-schemes" content="light dark" />
        <title>{props.subject}</title>
      </Head>
      <Preview>{props.preheader}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Section style={{ height: '4px', backgroundColor: accent, lineHeight: '4px', fontSize: '1px' }}>&nbsp;</Section>
          <Section style={styles.pad}>
            <Row>
              <Column>
                <table role="presentation" cellPadding={0} cellSpacing={0} border={0}>
                  <tbody>
                    <tr>
                      {props.logoSrc ? (
                        <td style={{ paddingRight: '10px', verticalAlign: 'middle' }}>
                          <Img src={props.logoSrc} alt="" width={36} height={36} style={{ display: 'block', maxHeight: '36px', width: 'auto' }} />
                        </td>
                      ) : null}
                      <td style={{ verticalAlign: 'middle' }}>
                        <Text style={{ ...styles.brandName, margin: 0 }}>{business.name || 'Invoice'}</Text>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </Column>
              <Column align="right">
                <Text style={{ ...styles.small, textAlign: 'right', margin: 0 }}>{doc.number}</Text>
              </Column>
            </Row>

            <Heading style={{ ...styles.heading, marginTop: '22px', color: accent }}>{title}</Heading>
            <Text style={styles.muted}>
              {doc.type === 'quote' ? 'Prepared for' : 'Billed to'} {doc.client.name || 'your client'}
              {doc.client.contact ? ` · ${doc.client.contact}` : ''}
            </Text>

            <Section style={styles.amountBox}>
              <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0}>
                <tbody>
                  <tr>
                    <td>
                      <Text style={styles.sectionTitle}>{props.amountLabel}</Text>
                      <Text style={styles.amountValue}>{props.amountText}</Text>
                    </td>
                    <td align="right" style={{ verticalAlign: 'bottom' }}>
                      <Text style={{ ...styles.small, textAlign: 'right' }}>{props.dueLabel}</Text>
                      <Text style={{ ...styles.muted, textAlign: 'right', fontWeight: 600 }}>{props.dueText}</Text>
                    </td>
                  </tr>
                </tbody>
              </table>
            </Section>
          </Section>

          <Section style={{ padding: '0 28px 8px' }}>
            <Text style={styles.message}>{props.message}</Text>
            {doc.projectName.trim() || doc.billingPeriod.trim() ? (
              <Text style={{ ...styles.small, marginBottom: '14px' }}>
                {doc.projectName.trim() ? `Project: ${doc.projectName.trim()}` : ''}
                {doc.projectName.trim() && doc.billingPeriod.trim() ? ' · ' : ''}
                {doc.billingPeriod.trim() ? `Period: ${doc.billingPeriod.trim()}` : ''}
              </Text>
            ) : null}

            <Text style={styles.sectionTitle}>Summary</Text>
            <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0}>
              <thead>
                <tr>
                  <th align="left" style={{ ...styles.tableHead, width: '72%' }}>
                    Item
                  </th>
                  <th align="right" style={{ ...styles.tableHead, width: '10%' }}>
                    Qty
                  </th>
                  <th align="right" style={{ ...styles.tableHead, width: '18%' }}>
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {props.summaryLines.map((line, index) => (
                  <SummaryRow key={index} {...line} />
                ))}
              </tbody>
            </table>
            {props.moreCount > 0 ? (
              <Text style={{ ...styles.small, paddingTop: '8px' }}>
                and {props.moreCount} more {props.moreCount === 1 ? 'item' : 'items'}, see the attached PDF
              </Text>
            ) : null}

            <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} style={{ marginTop: '14px' }}>
              <tbody>
                {props.showBreakup ? (
                  <>
                    <tr>
                      <td style={styles.totalLabel}>Subtotal</td>
                      <td style={styles.totalValue}>{props.subtotalText}</td>
                    </tr>
                    {totals.hasDiscount ? (
                      <tr>
                        <td style={styles.totalLabel}>Discount</td>
                        <td style={styles.totalValue}>- {formatMoney(totals.discountPaise, doc.currency)}</td>
                      </tr>
                    ) : null}
                    {props.taxRows.map((row) => (
                      <tr key={row.label}>
                        <td style={styles.totalLabel}>{row.label}</td>
                        <td style={styles.totalValue}>{row.value}</td>
                      </tr>
                    ))}
                  </>
                ) : null}
                {totals.advancePaise > 0 ? (
                  <tr>
                    <td style={styles.totalLabel}>Total</td>
                    <td style={styles.totalValue}>{props.totalText}</td>
                  </tr>
                ) : null}
                <tr>
                  <td style={styles.grandLabel}>{props.amountLabel}</td>
                  <td style={styles.grandValue}>{props.amountText}</td>
                </tr>
              </tbody>
            </table>
            {totals.advancePaise > 0 ? (
              <Text style={{ ...styles.small, marginTop: '6px' }}>
                Advance received: {formatMoney(totals.advancePaise, doc.currency)}
              </Text>
            ) : null}
          </Section>

          {props.qrSrc || business.upiId.trim() || props.bankRows.length > 0 ? (
            <Section style={{ padding: '8px 28px 20px' }}>
              <Hr style={{ borderColor: '#D0D5DD', margin: '8px 0 18px' }} />
              <Text style={styles.sectionTitle}>Payment details</Text>
              <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0}>
                <tbody>
                  <tr>
                    {props.qrSrc ? (
                      <td style={{ width: '148px', verticalAlign: 'top', paddingRight: '18px' }}>
                        <Img
                          src={props.qrSrc}
                          alt={`UPI QR code to pay ${props.amountText}`}
                          width={132}
                          height={132}
                          style={{ display: 'block', border: '1px solid #D0D5DD', borderRadius: '6px' }}
                        />
                        <Text style={{ ...styles.small, marginTop: '4px', textAlign: 'center', width: '132px' }}>
                          Scan to pay
                        </Text>
                      </td>
                    ) : null}
                    <td style={{ verticalAlign: 'top' }}>
                      {business.upiId.trim() ? (
                        <Text style={{ ...styles.muted, margin: '0 0 8px' }}>
                          UPI ID: <strong style={{ color: '#101828' }}>{business.upiId.trim()}</strong>
                        </Text>
                      ) : null}
                      {props.bankRows.map((row) => (
                        <Text key={row.label} style={{ ...styles.muted, margin: '0 0 4px' }}>
                          {row.label}: <strong style={{ color: '#101828' }}>{row.value}</strong>
                        </Text>
                      ))}
                    </td>
                  </tr>
                </tbody>
              </table>
              <Text style={{ ...styles.small, marginTop: '12px' }}>
                The full {doc.type === 'quote' ? 'quotation' : 'invoice'} PDF is attached as {props.attachmentName}.
              </Text>
            </Section>
          ) : null}

          <Section style={styles.footer}>
            <Text style={{ fontSize: '12px', fontWeight: 700, color: '#101828', margin: '0 0 4px' }}>
              {business.name || 'InvoiceFlow'}
            </Text>
            {business.address ? <Text style={{ ...styles.small, margin: '0 0 2px' }}>{business.address}</Text> : null}
            {business.gstin ? <Text style={{ ...styles.small, margin: '0 0 2px' }}>GSTIN: {business.gstin}</Text> : null}
            <Text style={{ ...styles.small, margin: '0 0 2px' }}>
              {[business.email, business.phone].filter(Boolean).join(' · ')}
            </Text>
            <Text style={{ ...styles.small, marginTop: '10px', color: '#98A2B3' }}>Sent with InvoiceFlow</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
