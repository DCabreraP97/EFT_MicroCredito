import hre from "hardhat";
import fs from "fs";
// Si existe build.json (compilado con solc-js) se usa; si no, los artifacts de Hardhat.
const B = fs.existsSync("build.json") ? JSON.parse(fs.readFileSync("build.json")) : null;
const { ethers } = await hre.network.getOrCreate(); const provider = ethers.provider;
const fac = async (n, signer) => B ? new ethers.ContractFactory(B[n].abi, B[n].bytecode, signer) : ethers.getContractFactory(n, signer);
const [owner, borrower, otro] = await ethers.getSigners();
const gas = {};
const g = async (name, txp) => { const tx = await txp; const r = await tx.wait(); gas[name] = Number(r.gasUsed); return r; };
const fail = async (name, p) => { try { await p; console.log("NO FALLO?!", name); } catch (e) { console.log("revert OK ->", name, "|", (e.shortMessage||e.message).match(/'(.*)'/)?.[1] || e.message.slice(0,90)); } };

const T = await (await fac("MockERC20", owner)).deploy();
let r = await T.deploymentTransaction().wait(); gas["deploy MockERC20"] = Number(r.gasUsed);
const M = await (await fac("MicroCreditoColateral", owner)).deploy(await T.getAddress());
r = await M.deploymentTransaction().wait(); gas["deploy MicroCredito"] = Number(r.gasUsed);
const MA = await M.getAddress();
await g("fondear pool (transfer)", T.transfer(MA, ethers.parseEther("1000")));
console.log("pool:", ethers.formatEther(await T.balanceOf(MA)), "TCRED");

// Negativos
await fail("credito sin colateral", M.connect(borrower).depositarColateralYTomarCredito(ethers.parseEther("100"), 3600));
await fail("credito mayor a liquidez", M.connect(borrower).depositarColateralYTomarCredito(ethers.parseEther("5000"), 3600, {value: ethers.parseEther("1")}));

// Flujo 1: pago
await g("depositarColateralYTomarCredito", M.connect(borrower).depositarColateralYTomarCredito(ethers.parseEther("100"), 3600, {value: ethers.parseEther("0.5")}));
console.log("estado:", await M.estadoPrestamo(), "tokens borrower:", ethers.formatEther(await T.balanceOf(borrower.address)), "ETH en contrato:", ethers.formatEther(await provider.getBalance(MA)));
await fail("segundo credito con uno activo", M.connect(otro).depositarColateralYTomarCredito(ethers.parseEther("10"), 3600, {value: ethers.parseEther("0.1")}));
await fail("pagar sin approve", M.connect(borrower).pagarPrestamo());
await fail("tercero intenta pagar", M.connect(otro).pagarPrestamo());
await fail("owner liquida antes de plazo", M.liquidarGarantia());
await g("approve", T.connect(borrower).approve(MA, ethers.parseEther("100")));
await g("pagarPrestamo", M.connect(borrower).pagarPrestamo());
console.log("tras pago -> estado:", await M.estadoPrestamo(), "ETH contrato:", ethers.formatEther(await provider.getBalance(MA)), "pool:", ethers.formatEther(await T.balanceOf(MA)));

// Flujo 2: liquidación
await M.connect(borrower).depositarColateralYTomarCredito(ethers.parseEther("50"), 60, {value: ethers.parseEther("0.3")});
await fail("no-owner liquida", M.connect(otro).liquidarGarantia());
await provider.send("evm_increaseTime", [120]); await provider.send("evm_mine", []);
await T.connect(borrower).approve(MA, ethers.parseEther("50"));
await fail("pagar fuera de plazo", M.connect(borrower).pagarPrestamo());
const before = await provider.getBalance(owner.address);
await g("liquidarGarantia", M.liquidarGarantia());
console.log("tras liquidar -> estado:", await M.estadoPrestamo(), "ETH contrato:", ethers.formatEther(await provider.getBalance(MA)), "borrower se queda con:", ethers.formatEther(await T.balanceOf(borrower.address)), "TCRED");
console.log("GAS", JSON.stringify(gas, null, 1));
