# Mansa Realty Ebook Store

Static storefront for [strshop.jcmsite.com](https://strshop.jcmsite.com).

Twenty-three practical ebooks for Airbnb hosts and condo investors in the Philippines, by JC Manlapat.

Checkout is a manual QR payment: the buyer scans a GCash, Maya, BPI or PayPal QR code, uploads a payment screenshot, and the order is emailed to strshop@jcmsite.com. The download link is sent by hand after the payment is verified.

Payment methods are listed in `data/site.json` (`payment_methods`, `order_email`, `form_endpoint`, `contact_email`). Methods without a QR image stay hidden.
