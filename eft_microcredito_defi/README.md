# EFT Fundamentos de Blockchain: MicroCrédito Colateralizado DeFi

**Estudiante:** Diego Cabrera · **Asignatura:** Fundamentos de Blockchain (BCY0010) · Duoc UC · Diciembre 2026

DApp de microcréditos con garantía sobre Ethereum. El prestatario deposita ETH como colateral, recibe tokens TCRED (ERC-20) como crédito y recupera su garantía si devuelve los tokens antes del plazo. Si no paga a tiempo, el administrador liquida la garantía.

## Cómo probar la app

Abrir `index.html` (o el enlace de GitHub Pages). Por defecto parte en **modo demo**:

- Levanta una blockchain Ethereum simulada **dentro del navegador** (Ganache), sin MetaMask ni ETH de prueba.
- Despliega los contratos reales (`src/`, compilados con solc 0.8.20) y fondea el pool con 500 TCRED.
- La wallet de la demo genera una frase semilla y deriva 3 cuentas (Administrador, Prestatario y Tercero). Cada transacción se firma localmente.
- Flujo sugerido: Firmar términos → Tomar crédito → approve → pagar. Para liquidar: tomar un crédito con plazo de 60 s → "Adelantar reloj" → cambiar a Administrador → Liquidar.
- La tabla "Historial de transacciones" funciona como un explorador: muestra bloque, hash, función, resultado (o motivo del revert), gas y eventos.

También existe un **modo Sepolia**: si se despliegan los contratos con Remix + MetaMask, basta pegar las direcciones en `CONFIG_SEPOLIA` dentro de `index.html`.

> Nota: abrir el archivo con doble clic también funciona, pero es mejor servirlo (GitHub Pages o `python -m http.server`).

## Estructura

| Ruta | Contenido |
|---|---|
| `src/MicroCreditoColateral.sol` | Contrato principal (13 TODO completados) |
| `src/MockERC20.sol` | Token del crédito (TCRED) |
| `index.html` | Interfaz (modo demo + modo Sepolia) |
| `app/contratos.js` | ABI y bytecode compilados que usa la demo |
| `lib/` | ethers.js 6.17 y Ganache 7.9 (navegador) |
| `simulacion.mjs` | Simulación con Hardhat: flujo completo + casos de error + gas |
| `docs/capturas/` | Capturas de la ejecución de la demo y registro de transacciones |
| `docs/EFT_Guia_Estudiante.md`, `infra/` | Material base entregado por el docente |

## Resultados

13 transacciones en la demo: 9 exitosas (deploys, fondeo, crédito, approve, pago, segundo crédito, liquidación) y 4 rechazadas a propósito por los `require` (tercero intenta pagar, liquidar antes del plazo, pagar sin approve y pagar fuera de plazo).

## Simulación local con Hardhat (opcional)

```bash
npm install
npx hardhat compile
npx hardhat run simulacion.mjs
```

---

*Plantilla base: repositorio del docente (worktechcode/eft_microcredito_defi).*
