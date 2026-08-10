# HW-03: Raw HTTP / HTTPS on sockets

## Структура

| Файл | Призначення |
|------|-------------|
| `src/server.js` | raw HTTP на `net.createServer()` |
| `src/https-server.js` | HTTPS на `tls.createServer()` (переюзає обробник із `server.js`) |
| `README.md` | команди запуску обох серверів, генерація сертифіката, debug-сесія |
| `.gitignore` | виключає `*.pem` / `*.key` |

## Запуск

```bash
node src/server.js
node src/https-server.js
```

## Self-signed сертифікат

```bash
dns=localhost
openssl req -x509 -newkey rsa:2048 -nodes \
  -keyout certs/key.pem \
  -out certs/cert.pem \
  -days 365 \
  -subj "/CN=${dns}" -addext "subjectAltName=DNS:${dns}"
```

## Debug-сесія

```bash
openssl s_client -connect localhost:3443 -servername localhost </dev/null
```

```text
CONNECTED(00000005)
depth=0 CN = localhost
verify error:num=18:self signed certificate
verify return:1
depth=0 CN = localhost
verify return:1
write W BLOCK
---
Certificate chain
 0 s:/CN=localhost
   i:/CN=localhost
---
Server certificate
-----BEGIN CERTIFICATE-----
MIICwzCCAaugAwIBAgIJANDLYTRnex5LMA0GCSqGSIb3DQEBCwUAMBQxEjAQBgNV
BAMMCWxvY2FsaG9zdDAeFw0yNjA4MTAxMzM0MjZaFw0yNzA4MTAxMzM0MjZaMBQx
EjAQBgNVBAMMCWxvY2FsaG9zdDCCASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoC
ggEBAL1QHYW6YaPS4BKHCODXsgvQA9S+aqD6m1dy+9GLAteTTVo/Pyv9frG8iotr
izhkCaqEqUGvirLuDERGxY1BQynaihx7NeFG6DOSBHsG3HkvIvCbB45UOxuKXVNq
63Y+06Ary4QnsOA9Aj3KkRUje6bfK20FIBsUWmZ1lrOLGG28Lvtd+x9AuvfB5LQU
fwDsf/khRADdTwFP/t6EeVotfDa5sqgI/r2GM95tipMN6JLB46G34/FqNw1WzvZ9
VGjAiWuzvZngzZYTnAa1AGhWFt7AVVwW3u0LNZ0EqVjKdTrQA0Uu4N+k0dEXoy4s
CaHuWBbYLGdRI9uvRpC38poFw6cCAwEAAaMYMBYwFAYDVR0RBA0wC4IJbG9jYWxo
b3N0MA0GCSqGSIb3DQEBCwUAA4IBAQBAfTVyiRFCK5NfY9k+PteMqGgeYDq2h8wi
+YXgG6s7JdU1+5tmXVnQyOSp830BhErAiADjwv5W/1Pt/hAHjZC3H4ZvT8ab1AaM
zLhosMAmssfYzEcs4mn/svYvsSVI+VvjX76OQRmrrA0eZVydMFGndZtyMhjggEi5
LpE8wBZeuym2bV6uIf7p7iS1jeYG1TH8vp+pXVttsWf/McosI3IWnFTmjKwmuLUv
b535FNQbZkKAfKc4nMPFBamNSMiu4PdKPURq144oHrDhdr4Goy+A0DM7ELbnUEet
yVTAp/PSDW0B0twLfql122zJNkS+3hA+w/TjDv2szY+cr0+p2tqs
-----END CERTIFICATE-----
subject=/CN=localhost
issuer=/CN=localhost
---
No client certificate CA names sent
Server Temp Key: ECDH, X25519, 253 bits
---
SSL handshake has read 1289 bytes and written 385 bytes
---
New, TLSv1/SSLv3, Cipher is AEAD-AES256-GCM-SHA384
Server public key is 2048 bit
Secure Renegotiation IS NOT supported
Compression: NONE
Expansion: NONE
No ALPN negotiated
SSL-Session:
    Protocol  : TLSv1.3
    Cipher    : AEAD-AES256-GCM-SHA384
    Session-ID: 
    Session-ID-ctx: 
    Master-Key: 
    Start Time: 1786368980
    Timeout   : 7200 (sec)
    Verify return code: 18 (self signed certificate)
---
read R BLOCK
read R BLOCK
```

Код `verify error:num=18` (`self signed certificate`) означає, що сертифікат підписаний тим самим ключем, яким виданий, тому OpenSSL не може перевірити його справжність — для локального self-signed сертифіката це очікувана поведінка, а не помилка сервера.
