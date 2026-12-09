var { BaseTransition: e, BaseTransitionPropsValidators: t, Comment: n, DeprecationTypes: r, EffectScope: i, ErrorCodes: a, ErrorTypeStrings: o, Fragment: s, KeepAlive: c, ReactiveEffect: l, Static: u, Suspense: d, Teleport: f, Text: p, TrackOpTypes: m, Transition: h, TransitionGroup: g, TriggerOpTypes: _, VueElement: v, __esModule: y, assertNumber: b, callWithAsyncErrorHandling: x, callWithErrorHandling: ee, camelize: S, capitalize: C, cloneVNode: w, compatUtils: te, compile: ne, computed: T, createApp: re, createBlock: E, createCommentVNode: D, createElementBlock: O, createElementVNode: k, createHydrationRenderer: ie, createPropsRestProxy: ae, createRenderer: oe, createSSRApp: se, createSlots: ce, createStaticVNode: le, createTextVNode: A, createVNode: ue, customRef: de, defineAsyncComponent: fe, defineComponent: pe, defineCustomElement: me, defineEmits: he, defineExpose: ge, defineModel: _e, defineOptions: ve, defineProps: ye, defineSSRCustomElement: be, defineSlots: xe, devtools: Se, effect: Ce, effectScope: we, getCurrentInstance: Te, getCurrentScope: Ee, getCurrentWatcher: De, getTransitionRawChildren: Oe, guardReactiveProps: ke, h: Ae, handleError: je, hasInjectionContext: Me, hydrate: Ne, hydrateOnIdle: Pe, hydrateOnInteraction: Fe, hydrateOnMediaQuery: Ie, hydrateOnVisible: Le, initCustomFormatter: Re, initDirectivesForSSR: ze, inject: Be, isMemoSame: Ve, isProxy: He, isReactive: Ue, isReadonly: We, isRef: Ge, isRuntimeOnly: Ke, isShallow: qe, isVNode: Je, markRaw: Ye, mergeDefaults: Xe, mergeModels: Ze, mergeProps: Qe, nextTick: $e, nodeOps: et, normalizeClass: j, normalizeProps: tt, normalizeStyle: nt, onActivated: rt, onBeforeMount: it, onBeforeUnmount: at, onBeforeUpdate: ot, onDeactivated: st, onErrorCaptured: ct, onMounted: M, onRenderTracked: lt, onRenderTriggered: ut, onScopeDispose: dt, onServerPrefetch: ft, onUnmounted: pt, onUpdated: mt, onWatcherCleanup: ht, openBlock: N, patchProp: gt, popScopeId: _t, provide: vt, proxyRefs: yt, pushScopeId: bt, queuePostFlushCb: xt, reactive: P, readonly: St, ref: F, registerRuntimeCompiler: Ct, render: wt, renderList: I, renderSlot: Tt, resolveComponent: Et, resolveDirective: Dt, resolveDynamicComponent: Ot, resolveFilter: kt, resolveTransitionHooks: At, setBlockTracking: jt, setDevtoolsHook: Mt, setTransitionHooks: Nt, shallowReactive: Pt, shallowReadonly: Ft, shallowRef: It, ssrContextKey: Lt, ssrUtils: Rt, stop: zt, toDisplayString: L, toHandlerKey: Bt, toHandlers: Vt, toRaw: Ht, toRef: Ut, toRefs: Wt, toValue: Gt, transformVNodeArgs: Kt, triggerRef: qt, unref: R, useAttrs: Jt, useCssModule: Yt, useCssVars: Xt, useHost: Zt, useId: Qt, useModel: $t, useSSRContext: en, useShadowRoot: tn, useSlots: nn, useTemplateRef: rn, useTransitionState: an, vModelCheckbox: z, vModelDynamic: on, vModelRadio: sn, vModelSelect: B, vModelText: V, vShow: cn, version: ln, warn: un, watch: H, watchEffect: dn, watchPostEffect: fn, watchSyncEffect: pn, withAsyncContext: mn, withCtx: hn, withDefaults: gn, withDirectives: U, withKeys: _n, withMemo: vn, withModifiers: W, withScopeId: yn } = window.Inventoros.Vue, G = P({
	dataUrl: "",
	actionUrl: "",
	currency: "USD",
	organization: "",
	accounts: [],
	settings: {},
	costCentres: [],
	can: {
		post: !1,
		manage: !1,
		stock: !1
	},
	today: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
	ready: !1,
	openVoucher: null,
	openReport: null,
	voucherChanged: 0
}), bn = () => document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || "");
async function xn(e, t, n) {
	try {
		let r = bn(), i = await fetch(t, {
			method: e,
			credentials: "same-origin",
			headers: {
				Accept: "application/json",
				"X-Requested-With": "XMLHttpRequest",
				...n ? { "Content-Type": "application/json" } : {},
				...e === "GET" ? {} : {
					"X-CSRF-TOKEN": r,
					"X-XSRF-TOKEN": r
				}
			},
			body: n ? JSON.stringify(n) : void 0
		}), a = await i.json().catch(() => null);
		if (!i.ok) {
			let e = a?.errors ? Object.values(a.errors)[0]?.[0] : null, t = i.status === 403 ? "You do not have permission to do this." : "That did not go through. Check the connection and try again.";
			return {
				ok: !1,
				error: e || a?.message || t
			};
		}
		return {
			ok: !0,
			data: a
		};
	} catch {
		return {
			ok: !1,
			error: "That did not go through. Check the connection and try again."
		};
	}
}
function K(e, t = {}) {
	let n = new URLSearchParams();
	Object.entries(t).forEach(([e, t]) => {
		t != null && t !== "" && n.set(e, t);
	});
	let r = n.toString();
	return xn("GET", `${G.dataUrl}/${e}${r ? `?${r}` : ""}`);
}
function q(e, t = {}) {
	return xn("POST", `${G.actionUrl}/${e}`, t);
}
async function Sn() {
	let e = await K("boot");
	return e.ok && (G.accounts = e.data.accounts, G.settings = e.data.settings, G.costCentres = e.data.cost_centres || [], G.can = e.data.can, G.today = e.data.today, G.ready = !0), e;
}
function J(e) {
	let t = Number(e || 0);
	try {
		return new Intl.NumberFormat(void 0, {
			style: "currency",
			currency: G.currency
		}).format(t);
	} catch {
		return t.toFixed(2);
	}
}
function Y(e) {
	let t = Number(e || 0);
	return Math.abs(t) < .005 ? "" : new Intl.NumberFormat(void 0, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).format(t);
}
function X(e) {
	return e ? `${e.code} ${e.name}` : "";
}
function Z(e) {
	return G.accounts.filter((t) => t.is_active && e(t));
}
var Cn = {
	journal: "Journal voucher",
	cash_payment: "Cash payment",
	cash_receipt: "Cash received",
	bank_payment: "Bank payment",
	bank_receipt: "Bank received",
	expense: "Expense",
	sales: "Sale",
	receipt: "Customer payment",
	refund: "Customer refund",
	purchase: "Purchase",
	sales_return: "Sales return",
	purchase_return: "Purchase return",
	stock: "Stock adjustment",
	opening: "Opening balance",
	depreciation: "Depreciation",
	asset: "Asset purchase",
	disposal: "Asset disposal",
	salary: "Salary",
	cheque: "Cheque"
}, Q = (e) => Cn[e] || e;
function wn(e) {
	return `${(e || G.today).slice(0, 7)}-01`;
}
function $(e, t) {
	if (!e) return;
	let n = [];
	e.querySelectorAll("tr").forEach((e) => {
		let t = [];
		e.querySelectorAll("th,td").forEach((e) => {
			let n = (e.innerText || "").replace(/\s+/g, " ").trim();
			t.push(`"${n.replace(/"/g, "\"\"")}"`);
		}), n.push(t.join(","));
	});
	let r = new Blob([`﻿${n.join("\r\n")}`], { type: "text/csv;charset=utf-8" }), i = document.createElement("a");
	i.href = URL.createObjectURL(r), i.download = `${t}.csv`, document.body.appendChild(i), i.click(), i.remove(), URL.revokeObjectURL(i.href);
}
// plugins/accounts/ui/src/views/Dashboard.vue
var Tn = {
	key: 0,
	class: "acc-message acc-message-bad"
}, En = {
	key: 1,
	class: "acc-muted"
}, Dn = { class: "acc-tiles" }, On = { class: "acc-tile" }, kn = { class: "acc-tile" }, An = { class: "acc-tile" }, jn = { class: "acc-tile" }, Mn = { class: "acc-tile" }, Nn = {
	class: "acc-two",
	style: { "margin-top": "16px" }
}, Pn = { class: "acc-card" }, Fn = { class: "acc-tiles" }, In = { class: "acc-tile" }, Ln = { class: "acc-tile" }, Rn = { class: "acc-tile" }, zn = {
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, Bn = { class: "acc-card" }, Vn = {
	class: "acc-bars",
	role: "img",
	"aria-label": "Income and expenses for the last six months"
}, Hn = { class: "acc-bar-pair" }, Un = ["title"], Wn = ["title"], Gn = {
	class: "acc-card",
	style: { "margin-top": "16px" }
}, Kn = { class: "acc-head" }, qn = { class: "acc-table-wrap" }, Jn = { class: "acc-table" }, Yn = { style: { "white-space": "nowrap" } }, Xn = ["onClick"], Zn = { class: "acc-num" }, Qn = { key: 0 }, $n = {
	__name: "Dashboard",
	emits: ["report", "go"],
	setup(e, { emit: t }) {
		let n = t, r = F(null), i = F(""), a = T(() => Math.max(1, ...(r.value?.trend || []).flatMap((e) => [e.income, e.expenses]))), o = (e) => `${Math.max(2, Math.round(Math.max(0, e) / a.value * 100))}%`;
		M(async () => {
			let e = await K("dashboard");
			e.ok ? r.value = e.data : i.value = e.error;
		});
		let c = () => ({
			from: wn(),
			to: G.today
		});
		return (e, t) => (N(), O("div", null, [
			i.value ? (N(), O("p", Tn, L(i.value), 1)) : D("", !0),
			!r.value && !i.value ? (N(), O("p", En, "Loading...")) : D("", !0),
			r.value ? (N(), O(s, { key: 2 }, [
				k("div", Dn, [
					k("div", On, [t[4] ||= k("span", null, "Cash in hand", -1), k("strong", { class: j({ "acc-neg": r.value.cash < 0 }) }, L(R(J)(r.value.cash)), 3)]),
					k("div", kn, [t[5] ||= k("span", null, "Bank balance", -1), k("strong", { class: j({ "acc-neg": r.value.bank < 0 }) }, L(R(J)(r.value.bank)), 3)]),
					k("div", An, [
						t[6] ||= k("span", null, "Customers owe you", -1),
						k("strong", null, L(R(J)(r.value.receivable)), 1),
						k("small", null, [k("button", {
							type: "button",
							class: "acc-link",
							onClick: t[0] ||= (e) => n("report", { name: "receivables" })
						}, " Who owes ")])
					]),
					k("div", jn, [
						t[7] ||= k("span", null, "You owe suppliers", -1),
						k("strong", null, L(R(J)(r.value.payable)), 1),
						k("small", null, [k("button", {
							type: "button",
							class: "acc-link",
							onClick: t[1] ||= (e) => n("report", { name: "payables" })
						}, " Who to pay ")])
					]),
					k("div", Mn, [t[8] ||= k("span", null, "Stock value in the books", -1), k("strong", null, L(R(J)(r.value.inventory)), 1)])
				]),
				k("div", Nn, [k("section", Pn, [
					t[11] ||= k("h2", null, "This month", -1),
					k("div", Fn, [
						k("div", In, [t[9] ||= k("span", null, "Income", -1), k("strong", null, L(R(J)(r.value.month.income)), 1)]),
						k("div", Ln, [t[10] ||= k("span", null, "Costs and expenses", -1), k("strong", null, L(R(J)(r.value.month.expenses)), 1)]),
						k("div", Rn, [k("span", null, L(r.value.month.profit < 0 ? "Loss" : "Profit"), 1), k("strong", { class: j(r.value.month.profit < 0 ? "acc-neg" : "acc-pos") }, L(R(J)(Math.abs(r.value.month.profit))), 3)])
					]),
					k("p", zn, [A(" Year so far (from " + L(r.value.year.from) + "): income " + L(R(J)(r.value.year.income)) + ", " + L(r.value.year.profit < 0 ? "loss" : "profit") + " " + L(R(J)(Math.abs(r.value.year.profit))) + ". ", 1), k("button", {
						type: "button",
						class: "acc-link",
						onClick: t[2] ||= (e) => n("report", {
							name: "profit-loss",
							params: c()
						})
					}, " Profit and loss ")])
				]), k("section", Bn, [
					t[12] ||= k("h2", null, "Last six months", -1),
					k("div", Vn, [(N(!0), O(s, null, I(r.value.trend, (e) => (N(), O("div", { key: e.month }, [k("div", Hn, [k("i", {
						style: nt({ height: o(e.income) }),
						title: `Income ${R(Y)(e.income) || "0"}`
					}, null, 12, Un), k("i", {
						style: nt({ height: o(e.expenses) }),
						title: `Expenses ${R(Y)(e.expenses) || "0"}`
					}, null, 12, Wn)]), k("small", null, L(e.month.slice(5)) + "/" + L(e.month.slice(2, 4)), 1)]))), 128))]),
					t[13] ||= k("p", {
						class: "acc-small acc-muted",
						style: { margin: "8px 0 0" }
					}, "Green is income, red is costs and expenses.", -1)
				])]),
				k("section", Gn, [k("div", Kn, [t[14] ||= k("h2", null, "Latest vouchers", -1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[3] ||= (e) => n("go", "vouchers")
				}, "All vouchers")]), k("div", qn, [k("table", Jn, [k("tbody", null, [(N(!0), O(s, null, I(r.value.recent, (e) => (N(), O("tr", { key: e.id }, [
					k("td", Yn, L(e.date), 1),
					k("td", null, [k("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => R(G).openVoucher = e.id
					}, L(e.number), 9, Xn)]),
					k("td", null, L(R(Q)(e.type)), 1),
					k("td", null, L(e.payee || e.narration), 1),
					k("td", Zn, L(R(Y)(e.amount)), 1)
				]))), 128)), r.value.recent.length ? D("", !0) : (N(), O("tr", Qn, [...t[15] ||= [k("td", { class: "acc-muted" }, " Nothing posted yet. Sales and purchases post themselves; use Settings to bring in records made before Accounts was switched on. ", -1)]]))])])])])
			], 64)) : D("", !0)
		]));
	}
}, er = {
	class: "acc-row",
	style: {
		"flex-wrap": "nowrap",
		gap: "6px"
	}
}, tr = ["value"], nr = {
	class: "acc-picker",
	style: {
		flex: "1",
		"min-width": "0"
	}
}, rr = ["placeholder"], ir = {
	key: 0,
	class: "acc-picker-list"
}, ar = ["onMousedown"], or = {
	__name: "PartyPicker",
	props: {
		modelValue: {
			type: Object,
			default: null
		},
		types: {
			type: Array,
			default: () => [
				"customer",
				"supplier",
				"employee"
			]
		},
		placeholder: {
			type: String,
			default: "Search by name"
		}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = F(n.modelValue?.type || n.types[0]), a = F(n.modelValue?.name || ""), o = F([]), c = F(!1), l = null;
		H(() => n.modelValue, (e) => {
			a.value = e?.name || "", e?.type && (i.value = e.type);
		}), H(() => n.types, (e) => {
			e.includes(i.value) || (i.value = e[0], p());
		});
		async function u() {
			let e = await K("parties", {
				type: i.value,
				q: a.value
			});
			o.value = e.ok ? e.data : [], c.value = !0;
		}
		function d() {
			n.modelValue && r("update:modelValue", null), clearTimeout(l), l = setTimeout(u, 250);
		}
		function f(e) {
			r("update:modelValue", e), a.value = e.name, c.value = !1;
		}
		function p() {
			a.value = "", o.value = [], r("update:modelValue", null);
		}
		function m() {
			p();
		}
		function h() {
			setTimeout(() => {
				c.value = !1;
			}, 150);
		}
		return (t, n) => (N(), O("div", er, [e.types.length > 1 ? U((N(), O("select", {
			key: 0,
			"onUpdate:modelValue": n[0] ||= (e) => i.value = e,
			class: "acc-select",
			style: {
				width: "110px",
				"flex-shrink": "0"
			},
			"aria-label": "Party type",
			onChange: m
		}, [(N(!0), O(s, null, I(e.types, (e) => (N(), O("option", {
			key: e,
			value: e
		}, L(e.charAt(0).toUpperCase() + e.slice(1)), 9, tr))), 128))], 544)), [[B, i.value]]) : D("", !0), k("div", nr, [U(k("input", {
			"onUpdate:modelValue": n[1] ||= (e) => a.value = e,
			type: "text",
			class: "acc-input",
			placeholder: e.placeholder,
			autocomplete: "off",
			onInput: d,
			onFocus: u,
			onBlur: h
		}, null, 40, rr), [[V, a.value]]), c.value && o.value.length ? (N(), O("ul", ir, [(N(!0), O(s, null, I(o.value, (e) => (N(), O("li", { key: e.id }, [k("button", {
			type: "button",
			onMousedown: W((t) => f(e), ["prevent"])
		}, L(e.name), 41, ar)]))), 128))])) : D("", !0)])]));
	}
}, sr = { class: "acc-head" }, cr = { class: "acc-grid" }, lr = { class: "acc-field" }, ur = {
	key: 0,
	class: "acc-field"
}, dr = ["value"], fr = {
	key: 1,
	class: "acc-field"
}, pr = { class: "acc-field" }, mr = { class: "acc-field" }, hr = {
	key: 2,
	class: "acc-field"
}, gr = {
	class: "acc-table-wrap",
	style: { "margin-top": "16px" }
}, _r = { class: "acc-table" }, vr = { style: { "min-width": "220px" } }, yr = {
	key: 0,
	style: { "min-width": "160px" }
}, br = {
	key: 2,
	class: "acc-num",
	style: { width: "150px" }
}, xr = ["onUpdate:modelValue", "onChange"], Sr = ["value"], Cr = ["onUpdate:modelValue"], wr = { key: 0 }, Tr = ["onUpdate:modelValue"], Er = ["value"], Dr = ["onUpdate:modelValue", "onInput"], Or = ["onUpdate:modelValue", "onInput"], kr = { key: 2 }, Ar = ["onUpdate:modelValue"], jr = ["onClick"], Mr = ["colspan"], Nr = { class: "acc-num" }, Pr = { class: "acc-num" }, Fr = {
	key: 1,
	class: "acc-num"
}, Ir = {
	key: 0,
	class: "acc-small acc-neg"
}, Lr = {
	key: 1,
	class: "acc-small acc-muted"
}, Rr = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, zr = {
	key: 2,
	class: "acc-message acc-message-bad"
}, Br = {
	class: "acc-row",
	style: { "margin-top": "16px" }
}, Vr = ["disabled"], Hr = {
	__name: "VoucherForm",
	props: { type: {
		type: String,
		required: !0
	} },
	emits: ["saved", "cancel"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = {
			receivable: ["customer"],
			payable: ["supplier"],
			advance: ["employee"]
		}, a = {
			supplier_payment: {
				label: "Supplier payment",
				key: "payable",
				paying: !0
			},
			customer_receipt: {
				label: "Customer receipt",
				key: "receivable",
				paying: !1
			}
		}, o = T(() => n.type === "journal" || n.type === "opening"), c = T(() => a[n.type] || null), l = T(() => c.value ? c.value.paying : [
			"cash_payment",
			"bank_payment",
			"expense"
		].includes(n.type)), u = T(() => (c.value ? c.value.label : Q(n.type)).toLowerCase()), d = T(() => n.type.startsWith("cash_") ? ["cash"] : n.type.startsWith("bank_") ? ["bank"] : ["cash", "bank"]), f = T(() => Z((e) => d.value.includes(e.kind))), p = T(() => Z((e) => n.type === "expense" ? e.type === "expense" : o.value || e.id !== g.moneyAccountId)), m = () => ({
			account_id: null,
			party: null,
			amount: "",
			debit: "",
			credit: "",
			memo: "",
			cost_centre_id: null
		}), h = T(() => G.costCentres.filter((e) => e.is_active)), g = P({
			date: G.today,
			narration: "",
			reference: "",
			payee: "",
			currency: "",
			rate: "",
			moneyAccountId: null,
			lines: [m(), m()]
		}), _ = F(""), v = F(!1);
		function y() {
			g.date = G.today, g.narration = "", g.reference = "", g.payee = "", g.currency = "", g.rate = "", g.moneyAccountId = f.value[0]?.id ?? null, g.lines = o.value ? [m(), m()] : [m()], c.value && (g.lines[0].account_id = G.accounts.find((e) => e.system_key === c.value.key)?.id ?? null), _.value = "";
		}
		H(() => n.type, y, { immediate: !0 });
		let b = (e) => G.accounts.find((t) => t.id === e), x = (e) => i[b(e.account_id)?.kind] || null;
		function ee(e) {
			let t = x(e);
			(!t || e.party && !t.includes(e.party.type)) && (e.party = null);
		}
		let S = (e) => {
			let t = Number(e);
			return Number.isFinite(t) && t > 0 ? Math.round(t * 100) / 100 : 0;
		}, C = T(() => {
			if (o.value) {
				let e = g.lines.reduce((e, t) => e + S(t.debit), 0), t = g.lines.reduce((e, t) => e + S(t.credit), 0);
				return {
					debit: e,
					credit: t,
					difference: Math.round((e - t) * 100) / 100
				};
			}
			let e = g.lines.reduce((e, t) => e + S(t.amount), 0);
			return {
				debit: e,
				credit: e,
				difference: 0
			};
		}), w = T(() => {
			let e = g.currency.trim().toUpperCase();
			return e.length === 3 && e !== String(G.currency).toUpperCase() ? e : "";
		});
		function te() {
			g.lines.push(m());
		}
		function ne(e) {
			g.lines.splice(e, 1), g.lines.length || g.lines.push(m());
		}
		function re() {
			let e = [];
			if (g.lines.forEach((t) => {
				let n = o.value ? S(t.debit) : l.value ? S(t.amount) : 0, r = o.value ? S(t.credit) : l.value ? 0 : S(t.amount);
				t.account_id && (n || r) && e.push({
					account_id: t.account_id,
					debit: n,
					credit: r,
					party_type: t.party?.type || null,
					party_id: t.party?.id || null,
					memo: t.memo || null,
					cost_centre_id: t.cost_centre_id || null
				});
			}), !o.value && e.length) {
				let t = C.value.debit;
				e.push({
					account_id: g.moneyAccountId,
					debit: l.value ? 0 : t,
					credit: l.value ? t : 0,
					party_type: null,
					party_id: null,
					memo: null
				});
			}
			return e;
		}
		async function ie() {
			if (_.value = "", !o.value && !g.moneyAccountId) {
				_.value = "Choose the cash or bank account.";
				return;
			}
			let e = re();
			if (e.length < 2) {
				_.value = "Add at least one line with an account and an amount.";
				return;
			}
			if (o.value && C.value.difference !== 0) {
				_.value = "Debits and credits must be equal.";
				return;
			}
			if (w.value && !(Number(g.rate) > 0)) {
				_.value = `Enter how many ${G.currency} one ${w.value} is worth.`;
				return;
			}
			v.value = !0;
			let t = n.type;
			c.value && (t = `${b(g.moneyAccountId)?.kind === "bank" ? "bank" : "cash"}_${l.value ? "payment" : "receipt"}`);
			let i = await q("vouchers", {
				type: t,
				date: g.date,
				narration: g.narration || null,
				reference: g.reference || null,
				payee: g.payee || null,
				currency: w.value || null,
				rate: w.value ? Number(g.rate) : null,
				lines: e
			});
			v.value = !1, i.ok ? (y(), r("saved", i.data.voucher)) : _.value = i.error;
		}
		return (t, n) => (N(), O("form", {
			class: "acc-card",
			onSubmit: W(ie, ["prevent"])
		}, [
			k("div", sr, [k("h2", null, "New " + L(u.value), 1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small",
				onClick: n[0] ||= (e) => r("cancel")
			}, "Cancel")]),
			k("div", cr, [
				k("label", lr, [n[8] ||= k("span", null, "Date", -1), U(k("input", {
					"onUpdate:modelValue": n[1] ||= (e) => g.date = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, g.date]])]),
				o.value ? D("", !0) : (N(), O("label", ur, [k("span", null, L(l.value ? "Paid from" : "Received in"), 1), U(k("select", {
					"onUpdate:modelValue": n[2] ||= (e) => g.moneyAccountId = e,
					class: "acc-select",
					required: ""
				}, [(N(!0), O(s, null, I(f.value, (e) => (N(), O("option", {
					key: e.id,
					value: e.id
				}, L(R(X)(e)), 9, dr))), 128))], 512), [[B, g.moneyAccountId]])])),
				o.value ? D("", !0) : (N(), O("label", fr, [k("span", null, L(l.value ? "Paid to" : "Received from"), 1), U(k("input", {
					"onUpdate:modelValue": n[3] ||= (e) => g.payee = e,
					type: "text",
					class: "acc-input",
					maxlength: "160"
				}, null, 512), [[V, g.payee]])])),
				k("label", pr, [n[9] ||= k("span", null, "Reference (cheque, bill or slip number)", -1), U(k("input", {
					"onUpdate:modelValue": n[4] ||= (e) => g.reference = e,
					type: "text",
					class: "acc-input",
					maxlength: "120"
				}, null, 512), [[V, g.reference]])]),
				k("label", mr, [k("span", null, "Currency (leave empty for " + L(R(G).currency) + ")", 1), U(k("input", {
					"onUpdate:modelValue": n[5] ||= (e) => g.currency = e,
					type: "text",
					class: "acc-input",
					maxlength: "3",
					placeholder: "USD",
					style: { "text-transform": "uppercase" }
				}, null, 512), [[V, g.currency]])]),
				w.value ? (N(), O("label", hr, [k("span", null, L(R(G).currency) + " for one " + L(w.value), 1), U(k("input", {
					"onUpdate:modelValue": n[6] ||= (e) => g.rate = e,
					type: "number",
					min: "0",
					step: "0.000001",
					class: "acc-input acc-num",
					required: ""
				}, null, 512), [[V, g.rate]])])) : D("", !0)
			]),
			k("div", gr, [k("table", _r, [
				k("thead", null, [k("tr", null, [
					k("th", vr, L(e.type === "expense" ? "Expense head" : "Account"), 1),
					n[12] ||= k("th", { style: { "min-width": "220px" } }, "Party", -1),
					n[13] ||= k("th", { style: { "min-width": "160px" } }, "Note", -1),
					h.value.length ? (N(), O("th", yr, "Cost centre")) : D("", !0),
					o.value ? (N(), O(s, { key: 1 }, [n[10] ||= k("th", {
						class: "acc-num",
						style: { width: "130px" }
					}, "Debit", -1), n[11] ||= k("th", {
						class: "acc-num",
						style: { width: "130px" }
					}, "Credit", -1)], 64)) : (N(), O("th", br, "Amount")),
					n[14] ||= k("th", { style: { width: "40px" } }, null, -1)
				])]),
				k("tbody", null, [(N(!0), O(s, null, I(g.lines, (e, t) => (N(), O("tr", { key: t }, [
					k("td", null, [U(k("select", {
						"onUpdate:modelValue": (t) => e.account_id = t,
						class: "acc-select",
						"aria-label": "Account",
						onChange: (t) => ee(e)
					}, [n[15] ||= k("option", { value: null }, "Choose...", -1), (N(!0), O(s, null, I(p.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Sr))), 128))], 40, xr), [[B, e.account_id]])]),
					k("td", null, [x(e) ? (N(), E(or, {
						key: 0,
						modelValue: e.party,
						"onUpdate:modelValue": (t) => e.party = t,
						types: x(e)
					}, null, 8, [
						"modelValue",
						"onUpdate:modelValue",
						"types"
					])) : D("", !0)]),
					k("td", null, [U(k("input", {
						"onUpdate:modelValue": (t) => e.memo = t,
						type: "text",
						class: "acc-input",
						maxlength: "255",
						"aria-label": "Note"
					}, null, 8, Cr), [[V, e.memo]])]),
					h.value.length ? (N(), O("td", wr, [U(k("select", {
						"onUpdate:modelValue": (t) => e.cost_centre_id = t,
						class: "acc-select",
						"aria-label": "Cost centre"
					}, [n[16] ||= k("option", { value: null }, "None", -1), (N(!0), O(s, null, I(h.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(e.code) + " " + L(e.name), 9, Er))), 128))], 8, Tr), [[B, e.cost_centre_id]])])) : D("", !0),
					o.value ? (N(), O(s, { key: 1 }, [k("td", null, [U(k("input", {
						"onUpdate:modelValue": (t) => e.debit = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Debit",
						onInput: (t) => e.debit && (e.credit = "")
					}, null, 40, Dr), [[V, e.debit]])]), k("td", null, [U(k("input", {
						"onUpdate:modelValue": (t) => e.credit = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Credit",
						onInput: (t) => e.credit && (e.debit = "")
					}, null, 40, Or), [[V, e.credit]])])], 64)) : (N(), O("td", kr, [U(k("input", {
						"onUpdate:modelValue": (t) => e.amount = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Amount"
					}, null, 8, Ar), [[V, e.amount]])])),
					k("td", null, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						"aria-label": "Remove line",
						onClick: (e) => ne(t)
					}, " × ", 8, jr)])
				]))), 128))]),
				k("tfoot", null, [k("tr", null, [
					k("td", { colspan: h.value.length ? 4 : 3 }, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: te
					}, "Add line")], 8, Mr),
					o.value ? (N(), O(s, { key: 0 }, [k("td", Nr, L(R(Y)(C.value.debit) || "0.00"), 1), k("td", Pr, L(R(Y)(C.value.credit) || "0.00"), 1)], 64)) : (N(), O("td", Fr, L(R(Y)(C.value.debit) || "0.00"), 1)),
					n[17] ||= k("td", null, null, -1)
				])])
			])]),
			o.value && C.value.difference !== 0 ? (N(), O("p", Ir, " Out of balance by " + L(R(Y)(Math.abs(C.value.difference))), 1)) : D("", !0),
			w.value && Number(g.rate) > 0 ? (N(), O("p", Lr, " Amounts are in " + L(w.value) + ". In the books: " + L(R(Y)(C.value.debit * Number(g.rate)) || "0.00") + " " + L(R(G).currency) + ". ", 1)) : D("", !0),
			k("label", Rr, [n[18] ||= k("span", null, "Narration", -1), U(k("input", {
				"onUpdate:modelValue": n[7] ||= (e) => g.narration = e,
				type: "text",
				class: "acc-input",
				maxlength: "1000"
			}, null, 512), [[V, g.narration]])]),
			_.value ? (N(), O("p", zr, L(_.value), 1)) : D("", !0),
			k("div", Br, [k("button", {
				type: "submit",
				class: "acc-btn acc-btn-primary",
				disabled: v.value
			}, L(v.value ? "Saving..." : "Post voucher"), 9, Vr)])
		], 32));
	}
}, Ur = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Wr = ["onClick"], Gr = {
	key: 2,
	class: "acc-message acc-message-ok"
}, Kr = { class: "acc-card" }, qr = { class: "acc-head" }, Jr = {
	key: 0,
	class: "acc-field",
	style: { width: "180px" }
}, Yr = ["value"], Xr = {
	class: "acc-field",
	style: { width: "150px" }
}, Zr = {
	class: "acc-field",
	style: { width: "150px" }
}, Qr = {
	class: "acc-field",
	style: { width: "130px" }
}, $r = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "160px"
	}
}, ei = {
	key: 0,
	class: "acc-message acc-message-bad"
}, ti = { class: "acc-table-wrap" }, ni = { style: { "white-space": "nowrap" } }, ri = ["onClick"], ii = { class: "acc-num" }, ai = { key: 0 }, oi = {
	colspan: "7",
	class: "acc-muted"
}, si = {
	key: 1,
	class: "acc-row acc-noprint",
	style: { "margin-top": "12px" }
}, ci = ["disabled"], li = { class: "acc-muted" }, ui = ["disabled"], di = {
	__name: "Vouchers",
	props: { preset: {
		type: String,
		default: ""
	} },
	setup(e) {
		let t = e, n = P({
			type: t.preset,
			from: "",
			to: "",
			q: "",
			status: ""
		}), r = P({
			rows: [],
			total: 0,
			page: 1,
			per_page: 50
		}), i = F(!1), a = F(""), o = F(""), c = F(""), l = F(null), u = T(() => G.can.post ? t.preset ? [t.preset] : [
			"customer_receipt",
			"supplier_payment",
			"journal",
			"cash_payment",
			"cash_receipt",
			"bank_payment",
			"bank_receipt",
			"expense",
			...G.can.manage ? ["opening"] : []
		] : []), d = {
			customer_receipt: "Customer receipt",
			supplier_payment: "Supplier payment"
		}, f = (e) => (d[e] || Q(e)).toLowerCase(), p = T(() => Math.max(1, Math.ceil(r.total / r.per_page)));
		async function m(e = 1) {
			i.value = !0;
			let t = await K("vouchers", {
				...n,
				page: e
			});
			i.value = !1, t.ok ? (a.value = "", Object.assign(r, t.data)) : a.value = t.error;
		}
		function h(e) {
			o.value = "", c.value = `${e.number} posted.`, m(1);
		}
		function g() {
			Object.assign(n, {
				type: t.preset,
				from: "",
				to: "",
				q: "",
				status: ""
			}), m(1);
		}
		return M(() => m(1)), H(() => G.voucherChanged, () => m(r.page)), (t, d) => (N(), O("div", null, [
			u.value.length && !o.value ? (N(), O("div", Ur, [(N(!0), O(s, null, I(u.value, (e) => (N(), O("button", {
				key: e,
				type: "button",
				class: j(["acc-btn", { "acc-btn-primary": u.value.length === 1 }]),
				onClick: (t) => {
					o.value = e, c.value = "";
				}
			}, " New " + L(f(e)), 11, Wr))), 128))])) : D("", !0),
			o.value ? (N(), E(Hr, {
				key: 1,
				type: o.value,
				onSaved: h,
				onCancel: d[0] ||= (e) => o.value = ""
			}, null, 8, ["type"])) : D("", !0),
			c.value ? (N(), O("p", Gr, L(c.value), 1)) : D("", !0),
			k("section", Kr, [
				k("div", qr, [k("h2", null, L(e.preset === "expense" ? "Expenses" : "Vouchers"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small acc-noprint",
					onClick: d[1] ||= (e) => R($)(l.value, "vouchers")
				}, " Export CSV ")]),
				k("form", {
					class: "acc-row acc-noprint",
					style: { "margin-bottom": "12px" },
					onSubmit: d[7] ||= W((e) => m(1), ["prevent"])
				}, [
					e.preset ? D("", !0) : (N(), O("label", Jr, [d[11] ||= k("span", null, "Type", -1), U(k("select", {
						"onUpdate:modelValue": d[2] ||= (e) => n.type = e,
						class: "acc-select"
					}, [d[10] ||= k("option", { value: "" }, "All types", -1), (N(!0), O(s, null, I(R(Cn), (e, t) => (N(), O("option", {
						key: t,
						value: t
					}, L(e), 9, Yr))), 128))], 512), [[B, n.type]])])),
					k("label", Xr, [d[12] ||= k("span", null, "From", -1), U(k("input", {
						"onUpdate:modelValue": d[3] ||= (e) => n.from = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, n.from]])]),
					k("label", Zr, [d[13] ||= k("span", null, "To", -1), U(k("input", {
						"onUpdate:modelValue": d[4] ||= (e) => n.to = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, n.to]])]),
					k("label", Qr, [d[15] ||= k("span", null, "Status", -1), U(k("select", {
						"onUpdate:modelValue": d[5] ||= (e) => n.status = e,
						class: "acc-select"
					}, [...d[14] ||= [
						k("option", { value: "" }, "All", -1),
						k("option", { value: "posted" }, "Posted", -1),
						k("option", { value: "void" }, "Void", -1)
					]], 512), [[B, n.status]])]),
					k("label", $r, [d[16] ||= k("span", null, "Search", -1), U(k("input", {
						"onUpdate:modelValue": d[6] ||= (e) => n.q = e,
						type: "search",
						class: "acc-input",
						placeholder: "Number, party, narration"
					}, null, 512), [[V, n.q]])]),
					d[17] ||= k("button", {
						type: "submit",
						class: "acc-btn"
					}, "Show", -1),
					k("button", {
						type: "button",
						class: "acc-btn",
						onClick: g
					}, "Clear")
				], 32),
				a.value ? (N(), O("p", ei, L(a.value), 1)) : D("", !0),
				k("div", ti, [k("table", {
					ref_key: "table",
					ref: l,
					class: "acc-table"
				}, [d[18] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Date"),
					k("th", null, "Number"),
					k("th", null, "Type"),
					k("th", null, "Party"),
					k("th", null, "Narration"),
					k("th", { class: "acc-num" }, "Amount"),
					k("th", null, "Status")
				])], -1), k("tbody", null, [(N(!0), O(s, null, I(r.rows, (e) => (N(), O("tr", { key: e.id }, [
					k("td", ni, L(e.date), 1),
					k("td", null, [k("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => R(G).openVoucher = e.id
					}, L(e.number), 9, ri)]),
					k("td", null, L(R(Q)(e.type)), 1),
					k("td", null, L(e.payee), 1),
					k("td", null, L(e.narration), 1),
					k("td", ii, L(R(Y)(e.amount)), 1),
					k("td", null, [k("span", { class: j(["acc-badge", { "acc-badge-void": e.status === "void" }]) }, L(e.status === "void" ? "Void" : "Posted"), 3)])
				]))), 128)), r.rows.length ? D("", !0) : (N(), O("tr", ai, [k("td", oi, L(i.value ? "Loading..." : "No vouchers match."), 1)]))])], 512)]),
				p.value > 1 ? (N(), O("div", si, [
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						disabled: r.page <= 1,
						onClick: d[8] ||= (e) => m(r.page - 1)
					}, " Previous ", 8, ci),
					k("span", li, "Page " + L(r.page) + " of " + L(p.value) + " (" + L(r.total) + " vouchers)", 1),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						disabled: r.page >= p.value,
						onClick: d[9] ||= (e) => m(r.page + 1)
					}, " Next ", 8, ui)
				])) : D("", !0)
			])
		]));
	}
}, fi = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, pi = { class: "acc-head" }, mi = { class: "acc-grid" }, hi = { class: "acc-field" }, gi = { class: "acc-field" }, _i = { class: "acc-field" }, vi = ["disabled"], yi = ["value"], bi = {
	key: 0,
	class: "acc-field"
}, xi = ["value"], Si = {
	key: 0,
	class: "acc-grid",
	style: { "margin-top": "12px" }
}, Ci = { class: "acc-field" }, wi = { class: "acc-field" }, Ti = { class: "acc-field" }, Ei = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, Di = {
	key: 1,
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center",
		"margin-top": "12px"
	}
}, Oi = {
	key: 2,
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, ki = {
	key: 3,
	class: "acc-message acc-message-bad"
}, Ai = {
	class: "acc-row",
	style: { "margin-top": "16px" }
}, ji = {
	key: 2,
	class: "acc-message acc-message-ok"
}, Mi = { class: "acc-card" }, Ni = { class: "acc-head" }, Pi = { class: "acc-table-wrap" }, Fi = { class: "acc-group" }, Ii = { colspan: "5" }, Li = ["onClick"], Ri = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, zi = { class: "acc-muted" }, Bi = { class: "acc-noprint" }, Vi = ["onClick"], Hi = {
	__name: "Chart",
	emits: ["report"],
	setup(e, { emit: t }) {
		let n = t, r = [
			{
				name: "asset",
				label: "Assets"
			},
			{
				name: "liability",
				label: "Liabilities"
			},
			{
				name: "equity",
				label: "Owner equity"
			},
			{
				name: "income",
				label: "Income"
			},
			{
				name: "expense",
				label: "Expenses"
			}
		], i = {
			asset: [
				["", "Ordinary asset"],
				["cash", "Cash"],
				["bank", "Bank account"],
				["fixed_asset", "Fixed asset"]
			],
			expense: [["", "Ordinary expense"], ["cogs", "Cost of goods sold"]]
		}, a = F(null), o = F(""), c = F(""), l = F(null), u = P({
			id: null,
			code: "",
			name: "",
			type: "expense",
			kind: "",
			bank_name: "",
			account_number: "",
			branch: "",
			notes: "",
			is_active: !0,
			system: !1
		}), d = T(() => r.map((e) => ({
			...e,
			accounts: G.accounts.filter((t) => t.type === e.name)
		}))), f = (e) => [
			"liability",
			"equity",
			"income"
		].includes(e.type) ? -e.balance : e.balance;
		function p(e = null) {
			o.value = "", c.value = "", Object.assign(u, e ? {
				...e,
				kind: e.kind || "",
				bank_name: e.bank_name || "",
				account_number: e.account_number || "",
				branch: e.branch || "",
				notes: e.notes || ""
			} : {
				id: null,
				code: "",
				name: "",
				type: "expense",
				kind: "",
				bank_name: "",
				account_number: "",
				branch: "",
				notes: "",
				is_active: !0,
				system: !1
			}), a.value = e ? e.id : "new";
		}
		function m() {
			p();
			let e = G.accounts.map((e) => Number(e.code)).filter((e) => e >= 1010 && e < 1100);
			u.type = "asset", u.kind = "bank", u.code = String(e.length ? Math.max(...e) + 1 : 1010);
		}
		async function h() {
			let e = await q(u.id ? `accounts/${u.id}` : "accounts", {
				code: u.code,
				name: u.name,
				type: u.type,
				kind: u.kind || null,
				bank_name: u.bank_name || null,
				account_number: u.account_number || null,
				branch: u.branch || null,
				notes: u.notes || null,
				is_active: u.is_active
			});
			e.ok ? (G.accounts = e.data.accounts, a.value = null, c.value = "Saved.") : o.value = e.error;
		}
		async function g() {
			if (!window.confirm(`Delete account ${u.code} ${u.name}?`)) return;
			let e = await q(`accounts/${u.id}/delete`);
			e.ok ? (G.accounts = e.data.accounts, a.value = null, c.value = "Deleted.") : o.value = e.error;
		}
		let _ = (e) => n("report", {
			name: "ledger",
			params: { account_id: e.id }
		});
		return Sn(), (e, t) => (N(), O("div", null, [
			R(G).can.manage && !a.value ? (N(), O("div", fi, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: t[0] ||= (e) => p()
			}, "New account"), k("button", {
				type: "button",
				class: "acc-btn",
				onClick: m
			}, "New bank account")])) : D("", !0),
			a.value ? (N(), O("form", {
				key: 1,
				class: "acc-card",
				onSubmit: W(h, ["prevent"])
			}, [
				k("div", pi, [k("h2", null, L(u.id ? "Edit account" : "New account"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[1] ||= (e) => a.value = null
				}, "Cancel")]),
				k("div", mi, [
					k("label", hi, [t[13] ||= k("span", null, "Code", -1), U(k("input", {
						"onUpdate:modelValue": t[2] ||= (e) => u.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "20",
						required: ""
					}, null, 512), [[V, u.code]])]),
					k("label", gi, [t[14] ||= k("span", null, "Name", -1), U(k("input", {
						"onUpdate:modelValue": t[3] ||= (e) => u.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[V, u.name]])]),
					k("label", _i, [t[15] ||= k("span", null, "Type", -1), U(k("select", {
						"onUpdate:modelValue": t[4] ||= (e) => u.type = e,
						class: "acc-select",
						disabled: u.system,
						onChange: t[5] ||= (e) => u.kind = ""
					}, [(N(), O(s, null, I(r, (e) => k("option", {
						key: e.name,
						value: e.name
					}, L(e.label), 9, yi)), 64))], 40, vi), [[B, u.type]])]),
					i[u.type] && !u.system ? (N(), O("label", bi, [t[16] ||= k("span", null, "Used as", -1), U(k("select", {
						"onUpdate:modelValue": t[6] ||= (e) => u.kind = e,
						class: "acc-select"
					}, [(N(!0), O(s, null, I(i[u.type], ([e, t]) => (N(), O("option", {
						key: e,
						value: e
					}, L(t), 9, xi))), 128))], 512), [[B, u.kind]])])) : D("", !0)
				]),
				u.kind === "bank" ? (N(), O("div", Si, [
					k("label", Ci, [t[17] ||= k("span", null, "Bank name", -1), U(k("input", {
						"onUpdate:modelValue": t[7] ||= (e) => u.bank_name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, u.bank_name]])]),
					k("label", wi, [t[18] ||= k("span", null, "Account number or IBAN", -1), U(k("input", {
						"onUpdate:modelValue": t[8] ||= (e) => u.account_number = e,
						type: "text",
						class: "acc-input",
						maxlength: "60"
					}, null, 512), [[V, u.account_number]])]),
					k("label", Ti, [t[19] ||= k("span", null, "Branch", -1), U(k("input", {
						"onUpdate:modelValue": t[9] ||= (e) => u.branch = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, u.branch]])])
				])) : D("", !0),
				k("label", Ei, [t[20] ||= k("span", null, "Notes", -1), U(k("input", {
					"onUpdate:modelValue": t[10] ||= (e) => u.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, u.notes]])]),
				u.id && !u.system ? (N(), O("label", Di, [U(k("input", {
					"onUpdate:modelValue": t[11] ||= (e) => u.is_active = e,
					type: "checkbox"
				}, null, 512), [[z, u.is_active]]), t[21] ||= k("span", null, "Active (can be used on new vouchers)", -1)])) : D("", !0),
				u.system ? (N(), O("p", Oi, " Automatic postings use this account, so its type cannot change and it cannot be deleted. ")) : D("", !0),
				o.value ? (N(), O("p", ki, L(o.value), 1)) : D("", !0),
				k("div", Ai, [t[22] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Save", -1), u.id && !u.system ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-danger",
					onClick: g
				}, " Delete ")) : D("", !0)])
			], 32)) : D("", !0),
			c.value ? (N(), O("p", ji, L(c.value), 1)) : D("", !0),
			k("section", Mi, [k("div", Ni, [t[23] ||= k("h2", null, "Chart of accounts", -1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: t[12] ||= (e) => R($)(l.value, "chart-of-accounts")
			}, " Export CSV ")]), k("div", Pi, [k("table", {
				ref_key: "table",
				ref: l,
				class: "acc-table"
			}, [t[24] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Code"),
				k("th", null, "Account"),
				k("th", null, "Details"),
				k("th", { class: "acc-num" }, "Balance"),
				k("th", { class: "acc-noprint" })
			])], -1), k("tbody", null, [(N(!0), O(s, null, I(d.value, (e) => (N(), O(s, { key: e.name }, [k("tr", Fi, [k("td", Ii, L(e.label), 1)]), (N(!0), O(s, null, I(e.accounts, (e) => (N(), O("tr", { key: e.id }, [
				k("td", null, L(e.code), 1),
				k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => _(e)
				}, L(e.name), 9, Li), e.is_active ? D("", !0) : (N(), O("span", Ri, "Inactive"))]),
				k("td", zi, L([
					e.bank_name,
					e.account_number,
					e.branch,
					e.notes
				].filter(Boolean).join(" · ")), 1),
				k("td", { class: j(["acc-num", { "acc-neg": f(e) < 0 }]) }, L(R(Y)(f(e)) || "0.00"), 3),
				k("td", Bi, [R(G).can.manage ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: (t) => p(e)
				}, " Edit ", 8, Vi)) : D("", !0)])
			]))), 128))], 64))), 128))])], 512)])])
		]));
	}
}, Ui = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Wi = { class: "acc-head" }, Gi = { class: "acc-grid" }, Ki = { class: "acc-field" }, qi = { class: "acc-field" }, Ji = { class: "acc-field" }, Yi = ["value"], Xi = { class: "acc-field" }, Zi = ["value"], Qi = { class: "acc-field" }, $i = { class: "acc-field" }, ea = { class: "acc-field" }, ta = { class: "acc-field" }, na = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, ra = {
	key: 0,
	class: "acc-message acc-message-bad"
}, ia = { class: "acc-head" }, aa = { class: "acc-row" }, oa = {
	class: "acc-field",
	style: { width: "180px" }
}, sa = {
	key: 0,
	class: "acc-message acc-message-bad"
}, ca = { class: "acc-head" }, la = { class: "acc-grid" }, ua = { class: "acc-field" }, da = { class: "acc-field" }, fa = { class: "acc-field" }, pa = ["value"], ma = {
	key: 0,
	class: "acc-message acc-message-bad"
}, ha = {
	key: 4,
	class: "acc-message acc-message-ok"
}, ga = {
	key: 5,
	class: "acc-message acc-message-bad"
}, _a = { class: "acc-card" }, va = { class: "acc-head" }, ya = { class: "acc-table-wrap" }, ba = {
	key: 0,
	class: "acc-muted acc-small"
}, xa = { style: { "white-space": "nowrap" } }, Sa = { class: "acc-num" }, Ca = { class: "acc-num" }, wa = { class: "acc-num" }, Ta = { class: "acc-num" }, Ea = { class: "acc-noprint" }, Da = ["onClick"], Oa = { key: 0 }, ka = { key: 0 }, Aa = { class: "acc-num" }, ja = { class: "acc-num" }, Ma = { class: "acc-num" }, Na = {
	__name: "Assets",
	setup(e) {
		let t = F([]), n = F(""), r = F(""), i = F(""), a = F(null), o = T(() => Z((e) => e.kind === "fixed_asset")), c = T(() => Z((e) => [
			"cash",
			"bank",
			"payable"
		].includes(e.kind) || e.system_key === "opening" || e.system_key === "capital")), l = T(() => Z((e) => ["cash", "bank"].includes(e.kind))), u = P({
			name: "",
			code: "",
			account_id: null,
			paid_from_account_id: null,
			purchased_on: G.today,
			cost: "",
			salvage: "",
			life_months: 60,
			notes: ""
		}), d = P({ through: G.today }), f = P({
			id: null,
			name: "",
			date: G.today,
			amount: "",
			account_id: null
		}), p = T(() => t.value.filter((e) => e.status === "active").reduce((e, t) => ({
			cost: e.cost + t.cost,
			depreciated: e.depreciated + t.depreciated,
			book: e.book + t.book_value
		}), {
			cost: 0,
			depreciated: 0,
			book: 0
		}));
		async function m() {
			let e = await K("assets");
			e.ok ? t.value = e.data : n.value = e.error;
		}
		function h(e) {
			i.value = e, n.value = "", r.value = "", e === "new" && Object.assign(u, {
				name: "",
				code: "",
				account_id: o.value[0]?.id ?? null,
				paid_from_account_id: c.value[0]?.id ?? null,
				purchased_on: G.today,
				cost: "",
				salvage: "",
				life_months: 60,
				notes: ""
			});
		}
		async function g() {
			let e = await q("assets", {
				...u,
				salvage: u.salvage || 0,
				code: u.code || null,
				notes: u.notes || null
			});
			e.ok ? (t.value = e.data.assets, i.value = "", r.value = "Asset recorded and its voucher posted.") : n.value = e.error;
		}
		async function _() {
			let e = await q("depreciation", { through: d.through });
			e.ok ? (t.value = e.data.assets_list, i.value = "", r.value = e.data.posted ? `Depreciation of ${J(e.data.amount)} posted for ${e.data.assets} asset(s).` : "Nothing to depreciate up to that date.") : n.value = e.error;
		}
		function v(e) {
			h("dispose"), Object.assign(f, {
				id: e.id,
				name: e.name,
				date: G.today,
				amount: "",
				account_id: l.value[0]?.id ?? null
			});
		}
		async function y() {
			let e = await q(`assets/${f.id}/dispose`, {
				date: f.date,
				amount: f.amount || 0,
				account_id: f.account_id
			});
			e.ok ? (t.value = e.data.assets, i.value = "", r.value = "Asset disposed and its voucher posted.") : n.value = e.error;
		}
		return M(m), (e, m) => (N(), O("div", null, [
			R(G).can.post && !i.value ? (N(), O("div", Ui, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: m[0] ||= (e) => h("new")
			}, "New asset"), k("button", {
				type: "button",
				class: "acc-btn",
				onClick: m[1] ||= (e) => h("depreciate")
			}, "Run depreciation")])) : D("", !0),
			i.value === "new" ? (N(), O("form", {
				key: 1,
				class: "acc-card",
				onSubmit: W(g, ["prevent"])
			}, [
				k("div", Wi, [m[19] ||= k("h2", null, "New asset", -1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[2] ||= (e) => i.value = ""
				}, "Cancel")]),
				k("div", Gi, [
					k("label", Ki, [m[20] ||= k("span", null, "Name", -1), U(k("input", {
						"onUpdate:modelValue": m[3] ||= (e) => u.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "160",
						required: ""
					}, null, 512), [[V, u.name]])]),
					k("label", qi, [m[21] ||= k("span", null, "Tag or serial number", -1), U(k("input", {
						"onUpdate:modelValue": m[4] ||= (e) => u.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, u.code]])]),
					k("label", Ji, [m[22] ||= k("span", null, "Asset account", -1), U(k("select", {
						"onUpdate:modelValue": m[5] ||= (e) => u.account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), O(s, null, I(o.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Yi))), 128))], 512), [[B, u.account_id]])]),
					k("label", Xi, [m[23] ||= k("span", null, "Paid from", -1), U(k("select", {
						"onUpdate:modelValue": m[6] ||= (e) => u.paid_from_account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), O(s, null, I(c.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Zi))), 128))], 512), [[B, u.paid_from_account_id]])]),
					k("label", Qi, [m[24] ||= k("span", null, "Bought on", -1), U(k("input", {
						"onUpdate:modelValue": m[7] ||= (e) => u.purchased_on = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, u.purchased_on]])]),
					k("label", $i, [m[25] ||= k("span", null, "Cost", -1), U(k("input", {
						"onUpdate:modelValue": m[8] ||= (e) => u.cost = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, u.cost]])]),
					k("label", ea, [m[26] ||= k("span", null, "Resale value at end of life", -1), U(k("input", {
						"onUpdate:modelValue": m[9] ||= (e) => u.salvage = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, u.salvage]])]),
					k("label", ta, [m[27] ||= k("span", null, "Useful life (months)", -1), U(k("input", {
						"onUpdate:modelValue": m[10] ||= (e) => u.life_months = e,
						type: "number",
						min: "1",
						max: "1200",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[
						V,
						u.life_months,
						void 0,
						{ number: !0 }
					]])])
				]),
				k("label", na, [m[28] ||= k("span", null, "Notes", -1), U(k("input", {
					"onUpdate:modelValue": m[11] ||= (e) => u.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, u.notes]])]),
				m[29] ||= k("p", {
					class: "acc-small acc-muted",
					style: { margin: "12px 0 0" }
				}, " For an asset you already owned before using Accounts, choose Opening balance equity under \"Paid from\". ", -1),
				n.value ? (N(), O("p", ra, L(n.value), 1)) : D("", !0),
				m[30] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Save asset", -1)
			], 32)) : D("", !0),
			i.value === "depreciate" ? (N(), O("form", {
				key: 2,
				class: "acc-card",
				onSubmit: W(_, ["prevent"])
			}, [
				k("div", ia, [m[31] ||= k("h2", null, "Run depreciation", -1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[12] ||= (e) => i.value = ""
				}, "Cancel")]),
				m[34] ||= k("p", {
					class: "acc-muted",
					style: { margin: "0 0 12px" }
				}, " Posts one voucher for every full month each active asset has been owned and not yet depreciated, spread evenly over its useful life. ", -1),
				k("div", aa, [k("label", oa, [m[32] ||= k("span", null, "Up to", -1), U(k("input", {
					"onUpdate:modelValue": m[13] ||= (e) => d.through = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, d.through]])]), m[33] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Post depreciation", -1)]),
				n.value ? (N(), O("p", sa, L(n.value), 1)) : D("", !0)
			], 32)) : D("", !0),
			i.value === "dispose" ? (N(), O("form", {
				key: 3,
				class: "acc-card",
				onSubmit: W(y, ["prevent"])
			}, [
				k("div", ca, [k("h2", null, "Dispose of " + L(f.name), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[14] ||= (e) => i.value = ""
				}, "Cancel")]),
				k("div", la, [
					k("label", ua, [m[35] ||= k("span", null, "Date", -1), U(k("input", {
						"onUpdate:modelValue": m[15] ||= (e) => f.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, f.date]])]),
					k("label", da, [m[36] ||= k("span", null, "Sold for (0 if scrapped)", -1), U(k("input", {
						"onUpdate:modelValue": m[16] ||= (e) => f.amount = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, f.amount]])]),
					k("label", fa, [m[37] ||= k("span", null, "Money received in", -1), U(k("select", {
						"onUpdate:modelValue": m[17] ||= (e) => f.account_id = e,
						class: "acc-select"
					}, [(N(!0), O(s, null, I(l.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, pa))), 128))], 512), [[B, f.account_id]])])
				]),
				n.value ? (N(), O("p", ma, L(n.value), 1)) : D("", !0),
				m[38] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-danger",
					style: { "margin-top": "16px" }
				}, "Dispose of asset", -1)
			], 32)) : D("", !0),
			r.value ? (N(), O("p", ha, L(r.value), 1)) : D("", !0),
			n.value && !i.value ? (N(), O("p", ga, L(n.value), 1)) : D("", !0),
			k("section", _a, [k("div", va, [m[39] ||= k("h2", null, "Asset register", -1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: m[18] ||= (e) => R($)(a.value, "assets")
			}, "Export CSV")]), k("div", ya, [k("table", {
				ref_key: "table",
				ref: a,
				class: "acc-table"
			}, [
				m[43] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Asset"),
					k("th", null, "Account"),
					k("th", null, "Bought"),
					k("th", { class: "acc-num" }, "Life"),
					k("th", { class: "acc-num" }, "Cost"),
					k("th", { class: "acc-num" }, "Depreciated"),
					k("th", { class: "acc-num" }, "Book value"),
					k("th", null, "Status"),
					k("th", { class: "acc-noprint" })
				])], -1),
				k("tbody", null, [(N(!0), O(s, null, I(t.value, (e) => (N(), O("tr", { key: e.id }, [
					k("td", null, [A(L(e.name) + " ", 1), e.code ? (N(), O("span", ba, "(" + L(e.code) + ")", 1)) : D("", !0)]),
					k("td", null, L(e.account), 1),
					k("td", xa, L(e.purchased_on), 1),
					k("td", Sa, L(e.life_months) + " mo", 1),
					k("td", Ca, L(R(Y)(e.cost)), 1),
					k("td", wa, L(R(Y)(e.depreciated)), 1),
					k("td", Ta, L(e.status === "active" ? R(Y)(e.book_value) : ""), 1),
					k("td", null, [k("span", { class: j(["acc-badge", { "acc-badge-void": e.status !== "active" }]) }, L(e.status === "active" ? "In use" : `Disposed ${e.disposed_on}`), 3)]),
					k("td", Ea, [R(G).can.post && e.status === "active" ? (N(), O("button", {
						key: 0,
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => v(e)
					}, " Dispose ", 8, Da)) : D("", !0)])
				]))), 128)), t.value.length ? D("", !0) : (N(), O("tr", Oa, [...m[40] ||= [k("td", {
					colspan: "9",
					class: "acc-muted"
				}, "No assets recorded yet.", -1)]]))]),
				t.value.length ? (N(), O("tfoot", ka, [k("tr", null, [
					m[41] ||= k("td", { colspan: "4" }, "In use", -1),
					k("td", Aa, L(R(Y)(p.value.cost)), 1),
					k("td", ja, L(R(Y)(p.value.depreciated)), 1),
					k("td", Ma, L(R(Y)(p.value.book)), 1),
					m[42] ||= k("td", { colspan: "2" }, null, -1)
				])])) : D("", !0)
			], 512)])])
		]));
	}
}, Pa = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Fa = { class: "acc-head" }, Ia = { class: "acc-grid" }, La = { class: "acc-field" }, Ra = { class: "acc-field" }, za = { class: "acc-field" }, Ba = { class: "acc-field" }, Va = { class: "acc-field" }, Ha = { class: "acc-field" }, Ua = { class: "acc-field" }, Wa = { class: "acc-field" }, Ga = { class: "acc-field" }, Ka = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, qa = {
	key: 0,
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center",
		"margin-top": "12px"
	}
}, Ja = {
	key: 1,
	class: "acc-message acc-message-bad"
}, Ya = { class: "acc-head" }, Xa = { class: "acc-grid" }, Za = { class: "acc-field" }, Qa = { class: "acc-field" }, $a = { class: "acc-field" }, eo = { class: "acc-field" }, to = { class: "acc-field" }, no = ["value"], ro = {
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, io = {
	key: 0,
	class: "acc-message acc-message-bad"
}, ao = { class: "acc-head" }, oo = { class: "acc-grid" }, so = { class: "acc-field" }, co = { class: "acc-field" }, lo = { class: "acc-field" }, uo = ["value"], fo = {
	key: 0,
	class: "acc-message acc-message-bad"
}, po = {
	key: 4,
	class: "acc-message acc-message-ok"
}, mo = {
	key: 5,
	class: "acc-message acc-message-bad"
}, ho = { class: "acc-card" }, go = { class: "acc-head" }, _o = { class: "acc-table-wrap" }, vo = ["onClick"], yo = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, bo = { style: { "white-space": "nowrap" } }, xo = { class: "acc-num" }, So = { class: "acc-num" }, Co = { class: "acc-noprint" }, wo = {
	key: 0,
	class: "acc-row",
	style: {
		gap: "6px",
		"flex-wrap": "nowrap"
	}
}, To = ["onClick"], Eo = ["onClick"], Do = ["onClick"], Oo = { key: 0 }, ko = {
	__name: "Employees",
	emits: ["report"],
	setup(e, { emit: t }) {
		let n = t, r = F([]), i = F(""), a = F(""), o = F(""), c = F(null), l = T(() => Z((e) => ["cash", "bank"].includes(e.kind))), u = T(() => G.accounts.find((e) => e.system_key === "advances")), d = P({
			id: null,
			name: "",
			code: "",
			designation: "",
			phone: "",
			national_id: "",
			joined_on: "",
			salary: "",
			allowance: "",
			tax: "",
			is_active: !0,
			notes: ""
		}), f = P({
			employee_id: null,
			name: "",
			month: G.today.slice(0, 7),
			date: G.today,
			amount: "",
			deduct_advance: "",
			account_id: null,
			advance: 0
		}), p = P({
			employee_id: null,
			name: "",
			date: G.today,
			amount: "",
			account_id: null
		});
		async function m() {
			let e = await K("employees");
			e.ok ? r.value = e.data : i.value = e.error;
		}
		function h(e) {
			o.value = e, i.value = "", a.value = "";
		}
		function g(e = null) {
			h("form"), Object.assign(d, e ? {
				...e,
				code: e.code || "",
				designation: e.designation || "",
				phone: e.phone || "",
				national_id: e.national_id || "",
				joined_on: e.joined_on || "",
				notes: e.notes || ""
			} : {
				id: null,
				name: "",
				code: "",
				designation: "",
				phone: "",
				national_id: "",
				joined_on: "",
				salary: "",
				allowance: "",
				tax: "",
				is_active: !0,
				notes: ""
			});
		}
		async function _() {
			let e = await q(d.id ? `employees/${d.id}` : "employees", {
				name: d.name,
				code: d.code || null,
				designation: d.designation || null,
				phone: d.phone || null,
				national_id: d.national_id || null,
				joined_on: d.joined_on || null,
				salary: d.salary || 0,
				allowance: d.allowance || 0,
				tax: d.tax || 0,
				is_active: d.is_active,
				notes: d.notes || null
			});
			e.ok ? (r.value = e.data.employees, o.value = "", a.value = "Employee saved.") : i.value = e.error;
		}
		function v(e) {
			h("pay"), Object.assign(f, {
				employee_id: e.id,
				name: e.name,
				month: G.today.slice(0, 7),
				date: G.today,
				amount: e.salary || "",
				deduct_advance: e.advance > 0 ? Math.min(e.advance, e.salary) : "",
				account_id: l.value[0]?.id ?? null,
				advance: e.advance
			});
		}
		async function y() {
			let e = await q("salary", {
				employee_id: f.employee_id,
				month: f.month,
				date: f.date,
				amount: f.amount,
				deduct_advance: f.deduct_advance || 0,
				account_id: f.account_id
			});
			e.ok ? (r.value = e.data.employees, o.value = "", a.value = `Salary posted as ${e.data.voucher.number}.`) : i.value = e.error;
		}
		function b(e) {
			h("advance"), Object.assign(p, {
				employee_id: e.id,
				name: e.name,
				date: G.today,
				amount: "",
				account_id: l.value[0]?.id ?? null
			});
		}
		async function x() {
			let e = G.accounts.find((e) => e.id === p.account_id), t = Number(p.amount);
			if (!e || !u.value || !(t > 0)) {
				i.value = "Enter an amount and choose the account it is paid from.";
				return;
			}
			let n = await q("vouchers", {
				type: e.kind === "bank" ? "bank_payment" : "cash_payment",
				date: p.date,
				narration: `Advance to ${p.name}`,
				payee: p.name,
				lines: [{
					account_id: u.value.id,
					debit: t,
					credit: 0,
					party_type: "employee",
					party_id: p.employee_id,
					memo: "Advance"
				}, {
					account_id: e.id,
					debit: 0,
					credit: t
				}]
			});
			n.ok ? (o.value = "", a.value = `Advance posted as ${n.data.voucher.number}.`, m()) : i.value = n.error;
		}
		let ee = (e) => n("report", {
			name: "party-ledger",
			params: { party: {
				type: "employee",
				id: e.id,
				name: e.name
			} }
		});
		return M(m), (e, t) => (N(), O("div", null, [
			R(G).can.post && !o.value ? (N(), O("div", Pa, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: t[0] ||= (e) => g()
			}, "New employee")])) : D("", !0),
			o.value === "form" ? (N(), O("form", {
				key: 1,
				class: "acc-card",
				onSubmit: W(_, ["prevent"])
			}, [
				k("div", Fa, [k("h2", null, L(d.id ? "Edit employee" : "New employee"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[1] ||= (e) => o.value = ""
				}, "Cancel")]),
				k("div", Ia, [
					k("label", La, [t[24] ||= k("span", null, "Name", -1), U(k("input", {
						"onUpdate:modelValue": t[2] ||= (e) => d.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "160",
						required: ""
					}, null, 512), [[V, d.name]])]),
					k("label", Ra, [t[25] ||= k("span", null, "Employee number", -1), U(k("input", {
						"onUpdate:modelValue": t[3] ||= (e) => d.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, d.code]])]),
					k("label", za, [t[26] ||= k("span", null, "Job title", -1), U(k("input", {
						"onUpdate:modelValue": t[4] ||= (e) => d.designation = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, d.designation]])]),
					k("label", Ba, [t[27] ||= k("span", null, "Phone", -1), U(k("input", {
						"onUpdate:modelValue": t[5] ||= (e) => d.phone = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, d.phone]])]),
					k("label", Va, [t[28] ||= k("span", null, "National ID (CNIC)", -1), U(k("input", {
						"onUpdate:modelValue": t[6] ||= (e) => d.national_id = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, d.national_id]])]),
					k("label", Ha, [t[29] ||= k("span", null, "Joined on", -1), U(k("input", {
						"onUpdate:modelValue": t[7] ||= (e) => d.joined_on = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, d.joined_on]])]),
					k("label", Ua, [t[30] ||= k("span", null, "Monthly salary", -1), U(k("input", {
						"onUpdate:modelValue": t[8] ||= (e) => d.salary = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, d.salary]])]),
					k("label", Wa, [t[31] ||= k("span", null, "Monthly allowances", -1), U(k("input", {
						"onUpdate:modelValue": t[9] ||= (e) => d.allowance = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, d.allowance]])]),
					k("label", Ga, [t[32] ||= k("span", null, "Monthly income tax to hold back", -1), U(k("input", {
						"onUpdate:modelValue": t[10] ||= (e) => d.tax = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, d.tax]])])
				]),
				k("label", Ka, [t[33] ||= k("span", null, "Notes", -1), U(k("input", {
					"onUpdate:modelValue": t[11] ||= (e) => d.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, d.notes]])]),
				d.id ? (N(), O("label", qa, [U(k("input", {
					"onUpdate:modelValue": t[12] ||= (e) => d.is_active = e,
					type: "checkbox"
				}, null, 512), [[z, d.is_active]]), t[34] ||= k("span", null, "Still working here", -1)])) : D("", !0),
				i.value ? (N(), O("p", Ja, L(i.value), 1)) : D("", !0),
				t[35] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Save employee", -1)
			], 32)) : D("", !0),
			o.value === "pay" ? (N(), O("form", {
				key: 2,
				class: "acc-card",
				onSubmit: W(y, ["prevent"])
			}, [
				k("div", Ya, [k("h2", null, "Pay salary: " + L(f.name), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[13] ||= (e) => o.value = ""
				}, "Cancel")]),
				k("div", Xa, [
					k("label", Za, [t[36] ||= k("span", null, "Salary month", -1), U(k("input", {
						"onUpdate:modelValue": t[14] ||= (e) => f.month = e,
						type: "month",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, f.month]])]),
					k("label", Qa, [t[37] ||= k("span", null, "Paid on", -1), U(k("input", {
						"onUpdate:modelValue": t[15] ||= (e) => f.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, f.date]])]),
					k("label", $a, [t[38] ||= k("span", null, "Salary", -1), U(k("input", {
						"onUpdate:modelValue": t[16] ||= (e) => f.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, f.amount]])]),
					k("label", eo, [k("span", null, "Advance to recover (owes " + L(R(Y)(f.advance) || "0.00") + ")", 1), U(k("input", {
						"onUpdate:modelValue": t[17] ||= (e) => f.deduct_advance = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, f.deduct_advance]])]),
					k("label", to, [t[39] ||= k("span", null, "Paid from", -1), U(k("select", {
						"onUpdate:modelValue": t[18] ||= (e) => f.account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), O(s, null, I(l.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, no))), 128))], 512), [[B, f.account_id]])])
				]),
				k("p", ro, " Paid out: " + L(R(Y)(Math.max(0, Number(f.amount || 0) - Number(f.deduct_advance || 0))) || "0.00"), 1),
				i.value ? (N(), O("p", io, L(i.value), 1)) : D("", !0),
				t[40] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Post salary", -1)
			], 32)) : D("", !0),
			o.value === "advance" ? (N(), O("form", {
				key: 3,
				class: "acc-card",
				onSubmit: W(x, ["prevent"])
			}, [
				k("div", ao, [k("h2", null, "Advance to " + L(p.name), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[19] ||= (e) => o.value = ""
				}, "Cancel")]),
				k("div", oo, [
					k("label", so, [t[41] ||= k("span", null, "Date", -1), U(k("input", {
						"onUpdate:modelValue": t[20] ||= (e) => p.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, p.date]])]),
					k("label", co, [t[42] ||= k("span", null, "Amount", -1), U(k("input", {
						"onUpdate:modelValue": t[21] ||= (e) => p.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, p.amount]])]),
					k("label", lo, [t[43] ||= k("span", null, "Paid from", -1), U(k("select", {
						"onUpdate:modelValue": t[22] ||= (e) => p.account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), O(s, null, I(l.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, uo))), 128))], 512), [[B, p.account_id]])])
				]),
				i.value ? (N(), O("p", fo, L(i.value), 1)) : D("", !0),
				t[44] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Post advance", -1)
			], 32)) : D("", !0),
			a.value ? (N(), O("p", po, L(a.value), 1)) : D("", !0),
			i.value && !o.value ? (N(), O("p", mo, L(i.value), 1)) : D("", !0),
			k("section", ho, [k("div", go, [t[45] ||= k("h2", null, "Employees", -1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: t[23] ||= (e) => R($)(c.value, "employees")
			}, "Export CSV")]), k("div", _o, [k("table", {
				ref_key: "table",
				ref: c,
				class: "acc-table"
			}, [t[47] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Name"),
				k("th", null, "Job title"),
				k("th", null, "Phone"),
				k("th", null, "Joined"),
				k("th", { class: "acc-num" }, "Salary"),
				k("th", { class: "acc-num" }, "Advance owed"),
				k("th", { class: "acc-noprint" })
			])], -1), k("tbody", null, [(N(!0), O(s, null, I(r.value, (e) => (N(), O("tr", { key: e.id }, [
				k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => ee(e)
				}, L(e.name), 9, vo), e.is_active ? D("", !0) : (N(), O("span", yo, "Left"))]),
				k("td", null, L(e.designation), 1),
				k("td", null, L(e.phone), 1),
				k("td", bo, L(e.joined_on), 1),
				k("td", xo, L(R(Y)(e.salary)), 1),
				k("td", So, L(R(Y)(e.advance)), 1),
				k("td", Co, [R(G).can.post ? (N(), O("div", wo, [
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => v(e)
					}, "Pay salary", 8, To),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => b(e)
					}, "Advance", 8, Eo),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => g(e)
					}, "Edit", 8, Do)
				])) : D("", !0)])
			]))), 128)), r.value.length ? D("", !0) : (N(), O("tr", Oo, [...t[46] ||= [k("td", {
				colspan: "7",
				class: "acc-muted"
			}, "No employees recorded yet.", -1)]]))])], 512)])])
		]));
	}
}, Ao = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, jo = {
	key: 1,
	class: "acc-message acc-message-bad"
}, Mo = { class: "acc-head" }, No = { class: "acc-grid" }, Po = { class: "acc-field" }, Fo = { class: "acc-field" }, Io = { class: "acc-field" }, Lo = {
	class: "acc-field acc-picker",
	style: { "margin-top": "16px" }
}, Ro = {
	key: 0,
	class: "acc-picker-list"
}, zo = ["onClick"], Bo = { class: "acc-muted" }, Vo = {
	class: "acc-table-wrap",
	style: { "margin-top": "12px" }
}, Ho = { class: "acc-table" }, Uo = { class: "acc-muted" }, Wo = { class: "acc-num" }, Go = ["onUpdate:modelValue"], Ko = ["onUpdate:modelValue"], qo = { class: "acc-num" }, Jo = ["onClick"], Yo = { key: 0 }, Xo = { key: 0 }, Zo = { class: "acc-num" }, Qo = {
	key: 0,
	class: "acc-message acc-message-bad"
}, $o = ["disabled"], es = {
	key: 3,
	class: "acc-message acc-message-ok"
}, ts = {
	key: 4,
	class: "acc-message acc-message-bad"
}, ns = { class: "acc-card" }, rs = { class: "acc-head" }, is = { class: "acc-table-wrap" }, as = { style: { "white-space": "nowrap" } }, os = ["onClick"], ss = { class: "acc-muted" }, cs = {
	key: 0,
	class: "acc-muted acc-small"
}, ls = { class: "acc-num" }, us = { class: "acc-noprint" }, ds = ["onClick"], fs = { key: 0 }, ps = {
	__name: "PurchaseReturns",
	setup(e) {
		let t = F([]), n = F(""), r = F(""), i = F(!1), a = F(!1), o = F(null), c = P({
			supplier: null,
			date: G.today,
			notes: "",
			items: []
		}), l = P({
			term: "",
			options: [],
			open: !1
		}), u = null, d = T(() => G.can.post && G.can.stock), f = T(() => c.items.reduce((e, t) => e + Number(t.quantity || 0) * Number(t.unit_cost || 0), 0));
		async function p() {
			let e = await K("purchase-returns");
			e.ok ? t.value = e.data : n.value = e.error;
		}
		function m() {
			Object.assign(c, {
				supplier: null,
				date: G.today,
				notes: "",
				items: []
			}), Object.assign(l, {
				term: "",
				options: [],
				open: !1
			}), n.value = "", r.value = "", i.value = !0;
		}
		function h() {
			clearTimeout(u), u = setTimeout(async () => {
				if (!l.term.trim()) {
					l.options = [];
					return;
				}
				let e = await K("products", { q: l.term });
				l.options = e.ok ? e.data : [], l.open = !0;
			}, 250);
		}
		function g(e) {
			let t = c.items.find((t) => t.product_id === e.product_id && t.variant_id === e.variant_id);
			t ? t.quantity = Number(t.quantity) + 1 : c.items.push({
				...e,
				quantity: 1,
				unit_cost: e.cost
			}), Object.assign(l, {
				term: "",
				options: [],
				open: !1
			});
		}
		async function _() {
			if (n.value = "", !c.supplier) {
				n.value = "Choose the supplier.";
				return;
			}
			if (!c.items.length) {
				n.value = "Add at least one item.";
				return;
			}
			a.value = !0;
			let e = await q("purchase-returns", {
				supplier_id: c.supplier.id,
				date: c.date,
				notes: c.notes || null,
				items: c.items.map((e) => ({
					product_id: e.product_id,
					variant_id: e.variant_id,
					quantity: Number(e.quantity),
					unit_cost: Number(e.unit_cost)
				}))
			});
			a.value = !1, e.ok ? (t.value = e.data.returns, i.value = !1, r.value = "Purchase return posted. Stock is reduced and the supplier balance is lower.") : n.value = e.error;
		}
		async function v(e) {
			if (!window.confirm(`Cancel ${e.number}? The stock goes back in and the voucher is voided.`)) return;
			let i = await q(`purchase-returns/${e.id}/void`);
			i.ok ? (t.value = i.data.returns, r.value = `${e.number} cancelled.`) : n.value = i.error;
		}
		return M(p), (e, u) => (N(), O("div", null, [
			d.value && !i.value ? (N(), O("div", Ao, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: m
			}, "New purchase return")])) : D("", !0),
			R(G).can.post && !R(G).can.stock ? (N(), O("p", jo, " A purchase return takes stock out, so it also needs the \"manage stock\" permission. ")) : D("", !0),
			i.value ? (N(), O("form", {
				key: 2,
				class: "acc-card",
				onSubmit: W(_, ["prevent"])
			}, [
				k("div", Mo, [u[7] ||= k("h2", null, "New purchase return", -1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: u[0] ||= (e) => i.value = !1
				}, "Cancel")]),
				k("div", No, [
					k("label", Po, [u[8] ||= k("span", null, "Supplier", -1), ue(or, {
						modelValue: c.supplier,
						"onUpdate:modelValue": u[1] ||= (e) => c.supplier = e,
						types: ["supplier"],
						placeholder: "Search suppliers"
					}, null, 8, ["modelValue"])]),
					k("label", Fo, [u[9] ||= k("span", null, "Date", -1), U(k("input", {
						"onUpdate:modelValue": u[2] ||= (e) => c.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, c.date]])]),
					k("label", Io, [u[10] ||= k("span", null, "Reason or note", -1), U(k("input", {
						"onUpdate:modelValue": u[3] ||= (e) => c.notes = e,
						type: "text",
						class: "acc-input",
						maxlength: "255"
					}, null, 512), [[V, c.notes]])])
				]),
				k("div", Lo, [
					u[11] ||= k("span", null, "Add an item", -1),
					U(k("input", {
						"onUpdate:modelValue": u[4] ||= (e) => l.term = e,
						type: "search",
						class: "acc-input",
						placeholder: "Product name, SKU or barcode",
						autocomplete: "off",
						onInput: h,
						onKeydown: u[5] ||= _n(W((e) => l.options.length === 1 && g(l.options[0]), ["prevent"]), ["enter"])
					}, null, 544), [[V, l.term]]),
					l.open && l.options.length ? (N(), O("ul", Ro, [(N(!0), O(s, null, I(l.options, (e) => (N(), O("li", { key: `${e.product_id}-${e.variant_id}` }, [k("button", {
						type: "button",
						onClick: (t) => g(e)
					}, [A(L(e.name) + " ", 1), k("span", Bo, L(e.sku) + " · in stock " + L(e.stock), 1)], 8, zo)]))), 128))])) : D("", !0)
				]),
				k("div", Vo, [k("table", Ho, [
					u[15] ||= k("thead", null, [k("tr", null, [
						k("th", null, "Item"),
						k("th", { class: "acc-num" }, "In stock"),
						k("th", {
							class: "acc-num",
							style: { width: "110px" }
						}, "Quantity"),
						k("th", {
							class: "acc-num",
							style: { width: "140px" }
						}, "Unit cost"),
						k("th", { class: "acc-num" }, "Total"),
						k("th", { style: { width: "40px" } })
					])], -1),
					k("tbody", null, [(N(!0), O(s, null, I(c.items, (e, t) => (N(), O("tr", { key: `${e.product_id}-${e.variant_id}` }, [
						k("td", null, [A(L(e.name) + " ", 1), k("span", Uo, L(e.sku), 1)]),
						k("td", Wo, L(e.stock), 1),
						k("td", null, [U(k("input", {
							"onUpdate:modelValue": (t) => e.quantity = t,
							type: "number",
							min: "1",
							step: "1",
							class: "acc-input acc-num",
							"aria-label": "Quantity"
						}, null, 8, Go), [[V, e.quantity]])]),
						k("td", null, [U(k("input", {
							"onUpdate:modelValue": (t) => e.unit_cost = t,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num",
							"aria-label": "Unit cost"
						}, null, 8, Ko), [[V, e.unit_cost]])]),
						k("td", qo, L(R(Y)(Number(e.quantity || 0) * Number(e.unit_cost || 0))), 1),
						k("td", null, [k("button", {
							type: "button",
							class: "acc-btn acc-btn-small",
							"aria-label": "Remove item",
							onClick: (e) => c.items.splice(t, 1)
						}, " × ", 8, Jo)])
					]))), 128)), c.items.length ? D("", !0) : (N(), O("tr", Yo, [...u[12] ||= [k("td", {
						colspan: "6",
						class: "acc-muted"
					}, "No items yet.", -1)]]))]),
					c.items.length ? (N(), O("tfoot", Xo, [k("tr", null, [
						u[13] ||= k("td", { colspan: "4" }, "Total", -1),
						k("td", Zo, L(R(Y)(f.value)), 1),
						u[14] ||= k("td", null, null, -1)
					])])) : D("", !0)
				])]),
				n.value ? (N(), O("p", Qo, L(n.value), 1)) : D("", !0),
				k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" },
					disabled: a.value
				}, L(a.value ? "Saving..." : "Post purchase return"), 9, $o)
			], 32)) : D("", !0),
			r.value ? (N(), O("p", es, L(r.value), 1)) : D("", !0),
			n.value && !i.value ? (N(), O("p", ts, L(n.value), 1)) : D("", !0),
			k("section", ns, [k("div", rs, [u[16] ||= k("h2", null, "Purchase returns", -1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: u[6] ||= (e) => R($)(o.value, "purchase-returns")
			}, "Export CSV")]), k("div", is, [k("table", {
				ref_key: "table",
				ref: o,
				class: "acc-table"
			}, [u[18] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Date"),
				k("th", null, "Number"),
				k("th", null, "Supplier"),
				k("th", null, "Items"),
				k("th", { class: "acc-num" }, "Total"),
				k("th", null, "Status"),
				k("th", { class: "acc-noprint" })
			])], -1), k("tbody", null, [(N(!0), O(s, null, I(t.value, (e) => (N(), O("tr", { key: e.id }, [
				k("td", as, L(e.date), 1),
				k("td", null, [e.voucher_id ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => R(G).openVoucher = e.voucher_id
				}, L(e.number), 9, os)) : (N(), O(s, { key: 1 }, [A(L(e.number), 1)], 64))]),
				k("td", null, L(e.supplier), 1),
				k("td", null, [(N(!0), O(s, null, I(e.items, (e, t) => (N(), O("div", { key: t }, [A(L(e.quantity) + " x " + L(e.name) + " ", 1), k("span", ss, L(e.sku), 1)]))), 128)), e.notes ? (N(), O("div", cs, L(e.notes), 1)) : D("", !0)]),
				k("td", ls, L(R(Y)(e.total)), 1),
				k("td", null, [k("span", { class: j(["acc-badge", { "acc-badge-void": e.status === "void" }]) }, L(e.status === "void" ? "Cancelled" : "Posted"), 3)]),
				k("td", us, [R(G).can.manage && R(G).can.stock && e.status === "posted" ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-small acc-btn-danger",
					onClick: (t) => v(e)
				}, " Cancel ", 8, ds)) : D("", !0)])
			]))), 128)), t.value.length ? D("", !0) : (N(), O("tr", fs, [...u[17] ||= [k("td", {
				colspan: "7",
				class: "acc-muted"
			}, "No purchase returns yet.", -1)]]))])], 512)])])
		]));
	}
}, ms = { class: "acc-tiles" }, hs = { class: "acc-tile" }, gs = { class: "acc-tile" }, _s = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { margin: "16px 0" }
}, vs = { class: "acc-head" }, ys = { class: "acc-grid" }, bs = { class: "acc-field" }, xs = { class: "acc-field" }, Ss = { value: null }, Cs = ["value"], ws = {
	key: 0,
	class: "acc-field"
}, Ts = { class: "acc-field" }, Es = {
	key: 1,
	class: "acc-field"
}, Ds = {
	key: 2,
	class: "acc-field"
}, Os = ["value"], ks = { class: "acc-field" }, As = { class: "acc-field" }, js = { class: "acc-field" }, Ms = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, Ns = {
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, Ps = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Fs = { class: "acc-head" }, Is = { style: { margin: "0 0 12px" } }, Ls = { class: "acc-grid" }, Rs = { class: "acc-field" }, zs = {
	key: 0,
	class: "acc-field"
}, Bs = ["value"], Vs = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Hs = {
	type: "submit",
	class: "acc-btn acc-btn-primary",
	style: { "margin-top": "16px" }
}, Us = {
	key: 3,
	class: "acc-message acc-message-ok"
}, Ws = {
	key: 4,
	class: "acc-message acc-message-bad"
}, Gs = { class: "acc-card acc-print" }, Ks = { class: "acc-head" }, qs = { class: "acc-row acc-noprint" }, Js = ["value"], Ys = { class: "acc-table-wrap" }, Xs = { style: { "white-space": "nowrap" } }, Zs = ["onClick"], Qs = { class: "acc-num" }, $s = {
	key: 0,
	class: "acc-badge"
}, ec = { class: "acc-noprint" }, tc = {
	key: 0,
	class: "acc-row",
	style: {
		gap: "6px",
		"flex-wrap": "nowrap"
	}
}, nc = ["onClick"], rc = ["onClick"], ic = ["onClick"], ac = { key: 0 }, oc = {
	__name: "Cheques",
	setup(e) {
		let t = F({
			rows: [],
			pending_received: 0,
			pending_issued: 0
		}), n = F("pending"), r = F(""), i = F(""), a = F(""), o = F(null), c = T(() => Z((e) => e.kind === "bank")), l = T(() => Z((e) => !["cash", "bank"].includes(e.kind) && !["cheques_in_hand", "cheques_issued"].includes(e.system_key))), u = P({
			direction: "received",
			party: null,
			party_name: "",
			account_id: null,
			cheque_no: "",
			bank_name: "",
			bank_account_id: null,
			cheque_date: G.today,
			date: G.today,
			amount: "",
			notes: ""
		}), d = P({
			id: null,
			action: "clear",
			label: "",
			received: !0,
			date: G.today,
			bank_account_id: null
		}), f = T(() => t.value.rows.filter((e) => !n.value || e.status === n.value));
		async function p() {
			let e = await K("cheques");
			e.ok ? t.value = e.data : r.value = e.error;
		}
		function m(e) {
			a.value = "form", r.value = "", i.value = "", Object.assign(u, {
				direction: e,
				party: null,
				party_name: "",
				account_id: null,
				cheque_no: "",
				bank_name: "",
				bank_account_id: c.value[0]?.id ?? null,
				cheque_date: G.today,
				date: G.today,
				amount: "",
				notes: ""
			});
		}
		async function h() {
			r.value = "";
			let e = await q("cheques", {
				direction: u.direction,
				party_type: u.party?.type || null,
				party_id: u.party?.id || null,
				party_name: u.party ? null : u.party_name || null,
				account_id: u.account_id || null,
				cheque_no: u.cheque_no,
				bank_name: u.direction === "received" && u.bank_name || null,
				bank_account_id: u.direction === "issued" ? u.bank_account_id : null,
				cheque_date: u.cheque_date,
				date: u.date,
				amount: u.amount,
				notes: u.notes || null
			});
			e.ok ? (t.value = e.data, a.value = "", i.value = "Cheque recorded.") : r.value = e.error;
		}
		function g(e, t) {
			a.value = "settle", r.value = "", i.value = "", Object.assign(d, {
				id: e.id,
				action: t,
				received: e.direction === "received",
				label: `${e.cheque_no} · ${e.party_name || e.account} · ${Y(e.amount)}`,
				date: t === "clear" && e.cheque_date > G.today ? e.cheque_date : G.today,
				bank_account_id: e.bank_account_id || c.value[0]?.id || null
			});
		}
		async function _() {
			r.value = "";
			let e = await q(`cheques/${d.id}/${d.action}`, {
				date: d.date,
				bank_account_id: d.action === "clear" && d.received ? d.bank_account_id : null
			});
			e.ok ? (t.value = e.data, a.value = "", i.value = d.action === "clear" ? "Cheque cleared." : "Cheque marked as returned unpaid.") : r.value = e.error;
		}
		async function v(e) {
			if (!window.confirm(`Cancel cheque ${e.cheque_no}? Its voucher will be voided.`)) return;
			r.value = "";
			let n = await q(`cheques/${e.id}/cancel`);
			n.ok ? (t.value = n.data, i.value = "Cheque cancelled.") : r.value = n.error;
		}
		let y = {
			pending: "Pending",
			cleared: "Cleared",
			bounced: "Returned unpaid",
			cancelled: "Cancelled"
		};
		return M(p), (e, p) => (N(), O("div", null, [
			k("div", ms, [k("div", hs, [p[18] ||= k("span", null, "Cheques in hand (not yet cleared)", -1), k("strong", null, L(R(J)(t.value.pending_received)), 1)]), k("div", gs, [p[19] ||= k("span", null, "Cheques issued (not yet cleared)", -1), k("strong", null, L(R(J)(t.value.pending_issued)), 1)])]),
			R(G).can.post && !a.value ? (N(), O("div", _s, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: p[0] ||= (e) => m("received")
			}, "Cheque received"), k("button", {
				type: "button",
				class: "acc-btn",
				onClick: p[1] ||= (e) => m("issued")
			}, "Cheque issued")])) : D("", !0),
			a.value === "form" ? (N(), O("form", {
				key: 1,
				class: "acc-card",
				onSubmit: W(h, ["prevent"])
			}, [
				k("div", vs, [k("h2", null, L(u.direction === "received" ? "Cheque received" : "Cheque issued"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: p[2] ||= (e) => a.value = ""
				}, "Cancel")]),
				k("div", ys, [
					k("div", bs, [k("span", null, L(u.direction === "received" ? "Received from" : "Given to"), 1), ue(or, {
						modelValue: u.party,
						"onUpdate:modelValue": p[3] ||= (e) => u.party = e,
						types: u.direction === "received" ? ["customer", "supplier"] : ["supplier", "customer"]
					}, null, 8, ["modelValue", "types"])]),
					k("label", xs, [p[20] ||= k("span", null, "Or another account (loan, capital, expense...)", -1), U(k("select", {
						"onUpdate:modelValue": p[4] ||= (e) => u.account_id = e,
						class: "acc-select"
					}, [k("option", Ss, L(u.direction === "received" ? "Customer balance (receivable)" : "Supplier balance (payable)"), 1), (N(!0), O(s, null, I(l.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Cs))), 128))], 512), [[B, u.account_id]])]),
					u.party ? D("", !0) : (N(), O("label", ws, [p[21] ||= k("span", null, "Name on the cheque", -1), U(k("input", {
						"onUpdate:modelValue": p[5] ||= (e) => u.party_name = e,
						type: "text",
						class: "acc-input",
						maxlength: "160"
					}, null, 512), [[V, u.party_name]])])),
					k("label", Ts, [p[22] ||= k("span", null, "Cheque number", -1), U(k("input", {
						"onUpdate:modelValue": p[6] ||= (e) => u.cheque_no = e,
						type: "text",
						class: "acc-input",
						maxlength: "60",
						required: ""
					}, null, 512), [[V, u.cheque_no]])]),
					u.direction === "received" ? (N(), O("label", Es, [p[23] ||= k("span", null, "Their bank", -1), U(k("input", {
						"onUpdate:modelValue": p[7] ||= (e) => u.bank_name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, u.bank_name]])])) : (N(), O("label", Ds, [p[24] ||= k("span", null, "Drawn on our bank account", -1), U(k("select", {
						"onUpdate:modelValue": p[8] ||= (e) => u.bank_account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), O(s, null, I(c.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Os))), 128))], 512), [[B, u.bank_account_id]])])),
					k("label", ks, [p[25] ||= k("span", null, "Date written on the cheque", -1), U(k("input", {
						"onUpdate:modelValue": p[9] ||= (e) => u.cheque_date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, u.cheque_date]])]),
					k("label", As, [k("span", null, L(u.direction === "received" ? "Received on" : "Given on"), 1), U(k("input", {
						"onUpdate:modelValue": p[10] ||= (e) => u.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, u.date]])]),
					k("label", js, [p[26] ||= k("span", null, "Amount", -1), U(k("input", {
						"onUpdate:modelValue": p[11] ||= (e) => u.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, u.amount]])])
				]),
				k("label", Ms, [p[27] ||= k("span", null, "Notes", -1), U(k("input", {
					"onUpdate:modelValue": p[12] ||= (e) => u.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, u.notes]])]),
				k("p", Ns, L(u.direction === "received" ? "The customer balance goes down now. The bank balance goes up when the cheque clears." : "The supplier balance goes down now. The bank balance goes down when the cheque clears."), 1),
				r.value ? (N(), O("p", Ps, L(r.value), 1)) : D("", !0),
				p[28] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Save cheque", -1)
			], 32)) : D("", !0),
			a.value === "settle" ? (N(), O("form", {
				key: 2,
				class: "acc-card",
				onSubmit: W(_, ["prevent"])
			}, [
				k("div", Fs, [k("h2", null, L(d.action === "clear" ? "Cheque cleared" : "Cheque returned unpaid"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: p[13] ||= (e) => a.value = ""
				}, "Cancel")]),
				k("p", Is, L(d.label), 1),
				k("div", Ls, [k("label", Rs, [k("span", null, L(d.action === "clear" ? "Cleared on" : "Returned on"), 1), U(k("input", {
					"onUpdate:modelValue": p[14] ||= (e) => d.date = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, d.date]])]), d.action === "clear" && d.received ? (N(), O("label", zs, [p[29] ||= k("span", null, "Paid into", -1), U(k("select", {
					"onUpdate:modelValue": p[15] ||= (e) => d.bank_account_id = e,
					class: "acc-select",
					required: ""
				}, [(N(!0), O(s, null, I(c.value, (e) => (N(), O("option", {
					key: e.id,
					value: e.id
				}, L(R(X)(e)), 9, Bs))), 128))], 512), [[B, d.bank_account_id]])])) : D("", !0)]),
				r.value ? (N(), O("p", Vs, L(r.value), 1)) : D("", !0),
				k("button", Hs, L(d.action === "clear" ? "Post clearing" : "Post return"), 1)
			], 32)) : D("", !0),
			i.value ? (N(), O("p", Us, L(i.value), 1)) : D("", !0),
			r.value && !a.value ? (N(), O("p", Ws, L(r.value), 1)) : D("", !0),
			k("section", Gs, [k("div", Ks, [p[31] ||= k("h2", null, "Cheques", -1), k("div", qs, [U(k("select", {
				"onUpdate:modelValue": p[16] ||= (e) => n.value = e,
				class: "acc-select",
				"aria-label": "Status",
				style: { width: "170px" }
			}, [p[30] ||= k("option", { value: "" }, "All", -1), (N(), O(s, null, I(y, (e, t) => k("option", {
				key: t,
				value: t
			}, L(e), 9, Js)), 64))], 512), [[B, n.value]]), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small",
				onClick: p[17] ||= (e) => R($)(o.value, "cheques")
			}, "Export CSV")])]), k("div", Ys, [k("table", {
				ref_key: "table",
				ref: o,
				class: "acc-table"
			}, [p[33] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Cheque date"),
				k("th", null, "Number"),
				k("th", null, "Type"),
				k("th", null, "Party"),
				k("th", null, "Bank"),
				k("th", { class: "acc-num" }, "Amount"),
				k("th", null, "Status"),
				k("th", { class: "acc-noprint" })
			])], -1), k("tbody", null, [(N(!0), O(s, null, I(f.value, (e) => (N(), O("tr", { key: e.id }, [
				k("td", Xs, L(e.cheque_date), 1),
				k("td", null, [e.voucher_id ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => R(G).openVoucher = e.voucher_id
				}, L(e.cheque_no), 9, Zs)) : (N(), O(s, { key: 1 }, [A(L(e.cheque_no), 1)], 64))]),
				k("td", null, L(e.direction === "received" ? "Received" : "Issued"), 1),
				k("td", null, L(e.party_name || e.account), 1),
				k("td", null, L(e.direction === "received" && e.bank_name || e.bank_account), 1),
				k("td", Qs, L(R(Y)(e.amount)), 1),
				k("td", null, [
					k("span", { class: j(["acc-badge", { "acc-badge-void": ["bounced", "cancelled"].includes(e.status) }]) }, L(y[e.status]), 3),
					e.due ? (N(), O("span", $s, "Due")) : D("", !0),
					e.settled_on ? (N(), O(s, { key: 1 }, [A(L(e.settled_on), 1)], 64)) : D("", !0)
				]),
				k("td", ec, [e.status === "pending" && R(G).can.post ? (N(), O("div", tc, [
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => g(e, "clear")
					}, "Cleared", 8, nc),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => g(e, "bounce")
					}, "Returned", 8, rc),
					R(G).can.manage ? (N(), O("button", {
						key: 0,
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => v(e)
					}, "Cancel", 8, ic)) : D("", !0)
				])) : D("", !0)])
			]))), 128)), f.value.length ? D("", !0) : (N(), O("tr", ac, [...p[32] ||= [k("td", {
				colspan: "8",
				class: "acc-muted"
			}, "No cheques here.", -1)]]))])], 512)])])
		]));
	}
}, sc = { class: "acc-row" }, cc = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "220px"
	}
}, lc = ["value"], uc = {
	class: "acc-field",
	style: { width: "160px" }
}, dc = {
	class: "acc-field",
	style: { width: "190px" }
}, fc = { style: {
	display: "flex",
	gap: "8px",
	"align-items": "center"
} }, pc = ["disabled"], mc = {
	key: 0,
	class: "acc-message acc-message-bad"
}, hc = {
	key: 1,
	class: "acc-message acc-message-ok"
}, gc = { class: "acc-tiles" }, _c = { class: "acc-tile" }, vc = { class: "acc-tile" }, yc = { class: "acc-tile" }, bc = { class: "acc-tile" }, xc = {
	key: 0,
	class: "acc-tile"
}, Sc = {
	class: "acc-card acc-print",
	style: { "margin-top": "16px" }
}, Cc = { class: "acc-head" }, wc = { class: "acc-muted acc-small" }, Tc = { class: "acc-row acc-noprint" }, Ec = {
	key: 0,
	class: "acc-small acc-muted"
}, Dc = { class: "acc-table-wrap" }, Oc = {
	class: "acc-noprint",
	style: { width: "36px" }
}, kc = ["checked"], Ac = { class: "acc-noprint" }, jc = ["value", "aria-label"], Mc = { style: { "white-space": "nowrap" } }, Nc = ["onClick"], Pc = { class: "acc-num" }, Fc = { class: "acc-num" }, Ic = { style: { "white-space": "nowrap" } }, Lc = { key: 0 }, Rc = {
	__name: "Reconcile",
	setup(e) {
		let t = T(() => Z((e) => ["bank", "cash"].includes(e.kind)).sort((e, t) => (e.kind === "bank" ? 0 : 1) - (t.kind === "bank" ? 0 : 1))), n = P({
			account_id: null,
			to: G.today,
			all: !1,
			statement: ""
		}), r = F(null), i = F([]), a = F(""), o = F(""), c = F(!1), l = F(null), u = () => window.print();
		async function d() {
			if (a.value = "", !n.account_id) {
				a.value = "Add a bank account under \"Accounts and banks\" first.";
				return;
			}
			c.value = !0;
			let e = await K("reconciliation", {
				account_id: n.account_id,
				to: n.to,
				all: +!!n.all
			});
			c.value = !1, e.ok ? (r.value = e.data, i.value = []) : a.value = e.error;
		}
		let f = T(() => n.statement !== "" && n.statement !== null), p = T(() => r.value && f.value ? Math.round((Number(n.statement) - r.value.cleared_balance) * 100) / 100 : null), m = T(() => (r.value?.lines || []).filter((e) => i.value.includes(e.id)).reduce((e, t) => e + t.debit - t.credit, 0));
		function h(e) {
			i.value = e.target.checked ? r.value.lines.map((e) => e.id) : [];
		}
		async function g(e) {
			if (!i.value.length) {
				a.value = "Tick at least one entry.";
				return;
			}
			a.value = "";
			let t = await q("reconcile", {
				account_id: n.account_id,
				line_ids: i.value,
				cleared_on: e ? n.to : null
			});
			t.ok ? (o.value = e ? `${t.data.changed} entries marked as cleared on ${n.to}.` : `${t.data.changed} entries marked as not cleared.`, d()) : a.value = t.error;
		}
		return M(() => {
			n.account_id = t.value[0]?.id ?? null, n.account_id && d();
		}), (e, f) => (N(), O("div", null, [k("form", {
			class: "acc-card acc-noprint",
			onSubmit: W(d, ["prevent"])
		}, [
			k("div", sc, [
				k("label", cc, [f[8] ||= k("span", null, "Bank account", -1), U(k("select", {
					"onUpdate:modelValue": f[0] ||= (e) => n.account_id = e,
					class: "acc-select"
				}, [(N(!0), O(s, null, I(t.value, (e) => (N(), O("option", {
					key: e.id,
					value: e.id
				}, L(R(X)(e)), 9, lc))), 128))], 512), [[B, n.account_id]])]),
				k("label", uc, [f[9] ||= k("span", null, "Statement date", -1), U(k("input", {
					"onUpdate:modelValue": f[1] ||= (e) => n.to = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, n.to]])]),
				k("label", dc, [f[10] ||= k("span", null, "Closing balance on statement", -1), U(k("input", {
					"onUpdate:modelValue": f[2] ||= (e) => n.statement = e,
					type: "number",
					step: "0.01",
					class: "acc-input acc-num"
				}, null, 512), [[V, n.statement]])]),
				k("label", fc, [U(k("input", {
					"onUpdate:modelValue": f[3] ||= (e) => n.all = e,
					type: "checkbox"
				}, null, 512), [[z, n.all]]), f[11] ||= k("span", null, "Show cleared entries of this month too", -1)]),
				k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					disabled: c.value
				}, L(c.value ? "Working..." : "Show"), 9, pc)
			]),
			a.value ? (N(), O("p", mc, L(a.value), 1)) : D("", !0),
			o.value ? (N(), O("p", hc, L(o.value), 1)) : D("", !0)
		], 32), r.value ? (N(), O(s, { key: 0 }, [k("div", gc, [
			k("div", _c, [f[12] ||= k("span", null, "Balance in the books", -1), k("strong", null, L(R(J)(r.value.book_balance)), 1)]),
			k("div", vc, [f[13] ||= k("span", null, "Deposits not yet at the bank", -1), k("strong", null, L(R(J)(r.value.uncleared_deposits)), 1)]),
			k("div", yc, [f[14] ||= k("span", null, "Payments not yet at the bank", -1), k("strong", null, L(R(J)(r.value.uncleared_payments)), 1)]),
			k("div", bc, [f[15] ||= k("span", null, "Statement should show", -1), k("strong", null, L(R(J)(r.value.cleared_balance)), 1)]),
			p.value === null ? D("", !0) : (N(), O("div", xc, [
				f[16] ||= k("span", null, "Difference from the statement", -1),
				k("strong", { class: j(p.value === 0 ? "acc-pos" : "acc-neg") }, L(R(J)(p.value)), 3),
				k("small", null, L(p.value === 0 ? "Reconciled." : "Tick more entries, or add what is missing (bank charges, profit, direct deposits)."), 1)
			]))
		]), k("section", Sc, [k("div", Cc, [k("div", null, [k("h2", null, L(n.all ? "Entries" : "Entries not yet on the statement"), 1), k("div", wc, L(R(G).organization) + " · " + L(r.value.account.code) + " " + L(r.value.account.name) + " · up to " + L(r.value.to), 1)]), k("div", Tc, [
			i.value.length ? (N(), O("span", Ec, L(i.value.length) + " ticked · " + L(R(Y)(m.value) || "0.00"), 1)) : D("", !0),
			R(G).can.post ? (N(), O(s, { key: 1 }, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-primary acc-btn-small",
				onClick: f[4] ||= (e) => g(!0)
			}, "Mark as cleared"), n.all ? (N(), O("button", {
				key: 0,
				type: "button",
				class: "acc-btn acc-btn-small",
				onClick: f[5] ||= (e) => g(!1)
			}, "Mark as not cleared")) : D("", !0)], 64)) : D("", !0),
			k("button", {
				type: "button",
				class: "acc-btn acc-btn-small",
				onClick: u
			}, "Print"),
			k("button", {
				type: "button",
				class: "acc-btn acc-btn-small",
				onClick: f[6] ||= (e) => R($)(l.value, "bank-reconciliation")
			}, "Export CSV")
		])]), k("div", Dc, [k("table", {
			ref_key: "table",
			ref: l,
			class: "acc-table"
		}, [k("thead", null, [k("tr", null, [
			k("th", Oc, [k("input", {
				type: "checkbox",
				"aria-label": "Tick all",
				checked: r.value.lines.length > 0 && i.value.length === r.value.lines.length,
				onChange: h
			}, null, 40, kc)]),
			f[17] ||= k("th", null, "Date", -1),
			f[18] ||= k("th", null, "Voucher", -1),
			f[19] ||= k("th", null, "Details", -1),
			f[20] ||= k("th", null, "Reference", -1),
			f[21] ||= k("th", { class: "acc-num" }, "Deposit", -1),
			f[22] ||= k("th", { class: "acc-num" }, "Payment", -1),
			f[23] ||= k("th", null, "Cleared on", -1)
		])]), k("tbody", null, [(N(!0), O(s, null, I(r.value.lines, (e) => (N(), O("tr", { key: e.id }, [
			k("td", Ac, [U(k("input", {
				"onUpdate:modelValue": f[7] ||= (e) => i.value = e,
				type: "checkbox",
				value: e.id,
				"aria-label": `Tick ${e.number}`
			}, null, 8, jc), [[z, i.value]])]),
			k("td", Mc, L(e.date), 1),
			k("td", null, [k("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => R(G).openVoucher = e.voucher_id
			}, L(e.number), 9, Nc)]),
			k("td", null, L(e.details), 1),
			k("td", null, L(e.reference), 1),
			k("td", Pc, L(R(Y)(e.debit)), 1),
			k("td", Fc, L(R(Y)(e.credit)), 1),
			k("td", Ic, L(e.cleared_on), 1)
		]))), 128)), r.value.lines.length ? D("", !0) : (N(), O("tr", Lc, [...f[24] ||= [k("td", {
			colspan: "8",
			class: "acc-muted"
		}, "Nothing outstanding. Every entry up to this date is cleared.", -1)]]))])], 512)])])], 64)) : D("", !0)]));
	}
}, zc = {
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Bc = {
	key: 0,
	class: "acc-message acc-message-ok acc-noprint"
}, Vc = {
	key: 1,
	class: "acc-message acc-message-bad acc-noprint"
}, Hc = {
	key: 2,
	class: "acc-card"
}, Uc = { class: "acc-head" }, Wc = { class: "acc-row" }, Gc = { class: "acc-table-wrap" }, Kc = { class: "acc-table" }, qc = [
	"onUpdate:modelValue",
	"aria-label",
	"disabled"
], Jc = ["value"], Yc = [
	"onUpdate:modelValue",
	"aria-label",
	"disabled"
], Xc = { key: 0 }, Zc = ["disabled"], Qc = { class: "acc-head" }, $c = { class: "acc-grid" }, el = { class: "acc-field" }, tl = { class: "acc-field" }, nl = { class: "acc-field" }, rl = { class: "acc-field" }, il = { class: "acc-field" }, al = { class: "acc-field" }, ol = { class: "acc-field" }, sl = { class: "acc-field" }, cl = { class: "acc-field" }, ll = ["value"], ul = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, dl = { style: { margin: "12px 0 0" } }, fl = {
	key: 0,
	class: "acc-message acc-message-bad"
}, pl = {
	key: 1,
	class: "acc-card acc-print"
}, ml = { class: "acc-head" }, hl = { class: "acc-muted acc-small" }, gl = { class: "acc-row acc-noprint" }, _l = { class: "acc-grid" }, vl = { key: 0 }, yl = { key: 1 }, bl = { key: 2 }, xl = {
	class: "acc-two",
	style: { "margin-top": "16px" }
}, Sl = { class: "acc-table-wrap" }, Cl = { class: "acc-table" }, wl = { class: "acc-num" }, Tl = { class: "acc-num" }, El = { class: "acc-num" }, Dl = { class: "acc-total" }, Ol = { class: "acc-num" }, kl = { class: "acc-table-wrap" }, Al = { class: "acc-table" }, jl = { class: "acc-num" }, Ml = { class: "acc-num" }, Nl = { class: "acc-num" }, Pl = { class: "acc-num" }, Fl = { class: "acc-total" }, Il = { class: "acc-num" }, Ll = { style: {
	margin: "16px 0 0",
	"font-size": "1.1em"
} }, Rl = {
	key: 0,
	class: "acc-muted",
	style: { margin: "8px 0 0" }
}, zl = { class: "acc-head" }, Bl = { class: "acc-muted acc-small" }, Vl = { class: "acc-row acc-noprint" }, Hl = { class: "acc-table-wrap" }, Ul = { class: "acc-num" }, Wl = { class: "acc-num" }, Gl = { class: "acc-num" }, Kl = { class: "acc-num" }, ql = { class: "acc-num" }, Jl = { class: "acc-num" }, Yl = ["onClick"], Xl = { class: "acc-num" }, Zl = { class: "acc-num" }, Ql = { class: "acc-num acc-muted" }, $l = { class: "acc-noprint" }, eu = {
	class: "acc-row",
	style: {
		gap: "6px",
		"flex-wrap": "nowrap"
	}
}, tu = ["onClick"], nu = ["onClick"], ru = ["onClick"], iu = { key: 0 }, au = {
	__name: "Payroll",
	setup(e) {
		let t = [
			{
				value: "",
				label: "Not marked"
			},
			{
				value: "present",
				label: "Present"
			},
			{
				value: "absent",
				label: "Absent (unpaid)"
			},
			{
				value: "half",
				label: "Half day"
			},
			{
				value: "leave",
				label: "Paid leave"
			},
			{
				value: "holiday",
				label: "Holiday"
			}
		], n = F("payslips"), r = F(""), i = F(""), a = T(() => Z((e) => ["cash", "bank"].includes(e.kind))), o = F(G.today), c = F([]), l = F(!1);
		async function u() {
			r.value = "";
			let e = await K("attendance", { date: o.value });
			e.ok ? c.value = e.data.rows : r.value = e.error;
		}
		function d(e) {
			c.value.forEach((t) => {
				t.status = e;
			});
		}
		async function f() {
			if (!c.value.length) return;
			l.value = !0, r.value = "";
			let e = await q("attendance", {
				date: o.value,
				rows: c.value.map((e) => ({
					employee_id: e.employee_id,
					status: e.status || null,
					note: e.note || null
				}))
			});
			l.value = !1, e.ok ? (c.value = e.data.rows, i.value = `Attendance saved for ${o.value}.`) : r.value = e.error;
		}
		let p = F(G.today.slice(0, 7)), m = F({
			month: p.value,
			days: 0,
			rows: []
		}), h = F(null), g = F(""), _ = F(null), v = P({
			employee_id: null,
			name: "",
			advance: 0,
			date: G.today,
			account_id: null,
			basic: "",
			allowances: "",
			overtime: "",
			absent_deduction: "",
			other_deduction: "",
			tax: "",
			deduct_advance: "",
			notes: ""
		});
		async function y() {
			r.value = "";
			let e = await K("payroll", { month: p.value });
			e.ok ? m.value = e.data : r.value = e.error;
		}
		let b = (e) => {
			let t = Number(e);
			return Number.isFinite(t) && t > 0 ? t : 0;
		}, x = T(() => b(v.basic) + b(v.allowances) + b(v.overtime) - b(v.absent_deduction) - b(v.other_deduction)), ee = T(() => Math.round((x.value - b(v.tax) - b(v.deduct_advance)) * 100) / 100);
		function S(e) {
			g.value = "form", r.value = "", i.value = "";
			let t = e.suggested;
			Object.assign(v, {
				employee_id: e.employee_id,
				name: e.name,
				advance: e.advance,
				date: G.today,
				account_id: a.value[0]?.id ?? null,
				basic: t.basic || "",
				allowances: t.allowances || "",
				overtime: "",
				absent_deduction: t.absent_deduction || "",
				other_deduction: "",
				tax: t.tax || "",
				deduct_advance: t.deduct_advance || "",
				notes: ""
			});
		}
		async function C() {
			r.value = "";
			let e = await q("payslips", {
				employee_id: v.employee_id,
				month: p.value,
				date: v.date,
				account_id: v.account_id,
				basic: b(v.basic),
				allowances: b(v.allowances),
				overtime: b(v.overtime),
				absent_deduction: b(v.absent_deduction),
				other_deduction: b(v.other_deduction),
				tax: b(v.tax),
				deduct_advance: b(v.deduct_advance),
				notes: v.notes || null
			});
			e.ok ? (m.value = e.data, g.value = "", i.value = `Payslip posted for ${v.name}.`) : r.value = e.error;
		}
		function w(e) {
			_.value = e, g.value = "view", r.value = "";
		}
		async function te(e) {
			if (!window.confirm(`Cancel the ${p.value} payslip of ${e.name}? Its salary voucher will be voided.`)) return;
			r.value = "";
			let t = await q(`payslips/${e.payslip.id}/void`, { month: p.value });
			t.ok ? (m.value = t.data, g.value = "", i.value = "Payslip cancelled.") : r.value = t.error;
		}
		let ne = T(() => m.value.rows.reduce((e, t) => e + (t.payslip ? t.payslip.net : 0), 0)), re = T(() => {
			let e = _.value?.payslip;
			return e ? e.basic + e.allowances + e.overtime : 0;
		}), E = T(() => {
			let e = _.value?.payslip;
			return e ? e.absent_deduction + e.other_deduction + e.tax + e.advance_recovered : 0;
		}), ie = () => window.print();
		function ae(e) {
			n.value = e, g.value = "", r.value = "", i.value = "", e === "attendance" ? u() : y();
		}
		return M(y), (e, b) => (N(), O("div", null, [
			k("div", zc, [k("button", {
				type: "button",
				class: j(["acc-btn", { "acc-btn-primary": n.value === "payslips" }]),
				onClick: b[0] ||= (e) => ae("payslips")
			}, "Payslips", 2), k("button", {
				type: "button",
				class: j(["acc-btn", { "acc-btn-primary": n.value === "attendance" }]),
				onClick: b[1] ||= (e) => ae("attendance")
			}, "Attendance", 2)]),
			i.value ? (N(), O("p", Bc, L(i.value), 1)) : D("", !0),
			r.value && g.value !== "form" ? (N(), O("p", Vc, L(r.value), 1)) : D("", !0),
			n.value === "attendance" ? (N(), O("section", Hc, [
				k("div", Uc, [b[19] ||= k("h2", null, "Attendance", -1), k("div", Wc, [U(k("input", {
					"onUpdate:modelValue": b[2] ||= (e) => o.value = e,
					type: "date",
					class: "acc-input",
					"aria-label": "Day",
					style: { width: "160px" },
					onChange: u
				}, null, 544), [[V, o.value]]), R(G).can.post ? (N(), O(s, { key: 0 }, [k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: b[3] ||= (e) => d("present")
				}, "All present"), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: b[4] ||= (e) => d("holiday")
				}, "Holiday")], 64)) : D("", !0)])]),
				k("div", Gc, [k("table", Kc, [b[21] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Employee"),
					k("th", null, "Job title"),
					k("th", { style: { width: "200px" } }, "Mark"),
					k("th", null, "Note")
				])], -1), k("tbody", null, [(N(!0), O(s, null, I(c.value, (e) => (N(), O("tr", { key: e.employee_id }, [
					k("td", null, L(e.name), 1),
					k("td", null, L(e.designation), 1),
					k("td", null, [U(k("select", {
						"onUpdate:modelValue": (t) => e.status = t,
						class: "acc-select",
						"aria-label": `Mark for ${e.name}`,
						disabled: !R(G).can.post
					}, [(N(), O(s, null, I(t, (e) => k("option", {
						key: e.value,
						value: e.value
					}, L(e.label), 9, Jc)), 64))], 8, qc), [[B, e.status]])]),
					k("td", null, [U(k("input", {
						"onUpdate:modelValue": (t) => e.note = t,
						type: "text",
						class: "acc-input",
						maxlength: "120",
						"aria-label": `Note for ${e.name}`,
						disabled: !R(G).can.post
					}, null, 8, Yc), [[V, e.note]])])
				]))), 128)), c.value.length ? D("", !0) : (N(), O("tr", Xc, [...b[20] ||= [k("td", {
					colspan: "4",
					class: "acc-muted"
				}, "No employees yet. Add them under Employees.", -1)]]))])])]),
				R(G).can.post && c.value.length ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" },
					disabled: l.value,
					onClick: f
				}, L(l.value ? "Saving..." : "Save attendance"), 9, Zc)) : D("", !0)
			])) : (N(), O(s, { key: 3 }, [
				g.value === "form" ? (N(), O("form", {
					key: 0,
					class: "acc-card acc-noprint",
					onSubmit: W(C, ["prevent"])
				}, [
					k("div", Qc, [k("h2", null, "Payslip " + L(p.value) + ": " + L(v.name), 1), k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: b[5] ||= (e) => g.value = ""
					}, "Cancel")]),
					k("div", $c, [
						k("label", el, [b[22] ||= k("span", null, "Basic salary", -1), U(k("input", {
							"onUpdate:modelValue": b[6] ||= (e) => v.basic = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.basic]])]),
						k("label", tl, [b[23] ||= k("span", null, "Allowances", -1), U(k("input", {
							"onUpdate:modelValue": b[7] ||= (e) => v.allowances = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.allowances]])]),
						k("label", nl, [b[24] ||= k("span", null, "Overtime or bonus", -1), U(k("input", {
							"onUpdate:modelValue": b[8] ||= (e) => v.overtime = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.overtime]])]),
						k("label", rl, [b[25] ||= k("span", null, "Deduction for absent days", -1), U(k("input", {
							"onUpdate:modelValue": b[9] ||= (e) => v.absent_deduction = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.absent_deduction]])]),
						k("label", il, [b[26] ||= k("span", null, "Other deductions (fines, late)", -1), U(k("input", {
							"onUpdate:modelValue": b[10] ||= (e) => v.other_deduction = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.other_deduction]])]),
						k("label", al, [b[27] ||= k("span", null, "Income tax held back", -1), U(k("input", {
							"onUpdate:modelValue": b[11] ||= (e) => v.tax = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.tax]])]),
						k("label", ol, [k("span", null, "Advance to recover (owes " + L(R(Y)(v.advance) || "0.00") + ")", 1), U(k("input", {
							"onUpdate:modelValue": b[12] ||= (e) => v.deduct_advance = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.deduct_advance]])]),
						k("label", sl, [b[28] ||= k("span", null, "Paid on", -1), U(k("input", {
							"onUpdate:modelValue": b[13] ||= (e) => v.date = e,
							type: "date",
							class: "acc-input",
							required: ""
						}, null, 512), [[V, v.date]])]),
						k("label", cl, [b[29] ||= k("span", null, "Paid from", -1), U(k("select", {
							"onUpdate:modelValue": b[14] ||= (e) => v.account_id = e,
							class: "acc-select",
							required: ""
						}, [(N(!0), O(s, null, I(a.value, (e) => (N(), O("option", {
							key: e.id,
							value: e.id
						}, L(R(X)(e)), 9, ll))), 128))], 512), [[B, v.account_id]])])
					]),
					k("label", ul, [b[30] ||= k("span", null, "Notes", -1), U(k("input", {
						"onUpdate:modelValue": b[15] ||= (e) => v.notes = e,
						type: "text",
						class: "acc-input",
						maxlength: "255"
					}, null, 512), [[V, v.notes]])]),
					k("p", dl, [A(" Pay earned " + L(R(Y)(x.value) || "0.00") + " · Net to pay ", 1), k("strong", { class: j({ "acc-neg": ee.value < 0 }) }, L(R(J)(ee.value)), 3)]),
					r.value ? (N(), O("p", fl, L(r.value), 1)) : D("", !0),
					b[31] ||= k("button", {
						type: "submit",
						class: "acc-btn acc-btn-primary",
						style: { "margin-top": "16px" }
					}, "Post payslip", -1)
				], 32)) : D("", !0),
				g.value === "view" && _.value ? (N(), O("section", pl, [
					k("div", ml, [k("div", null, [k("h2", null, "Payslip " + L(m.value.month), 1), k("div", hl, L(R(G).organization), 1)]), k("div", gl, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: ie
					}, "Print"), k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: b[16] ||= (e) => g.value = ""
					}, "Close")])]),
					k("div", _l, [
						k("div", null, [
							b[32] ||= k("span", { class: "acc-muted acc-small" }, "Employee", -1),
							b[33] ||= k("br", null, null, -1),
							A(L(_.value.name), 1)
						]),
						_.value.code ? (N(), O("div", vl, [
							b[34] ||= k("span", { class: "acc-muted acc-small" }, "Employee number", -1),
							b[35] ||= k("br", null, null, -1),
							A(L(_.value.code), 1)
						])) : D("", !0),
						_.value.designation ? (N(), O("div", yl, [
							b[36] ||= k("span", { class: "acc-muted acc-small" }, "Job title", -1),
							b[37] ||= k("br", null, null, -1),
							A(L(_.value.designation), 1)
						])) : D("", !0),
						_.value.national_id ? (N(), O("div", bl, [
							b[38] ||= k("span", { class: "acc-muted acc-small" }, "National ID", -1),
							b[39] ||= k("br", null, null, -1),
							A(L(_.value.national_id), 1)
						])) : D("", !0),
						k("div", null, [
							b[40] ||= k("span", { class: "acc-muted acc-small" }, "Paid on", -1),
							b[41] ||= k("br", null, null, -1),
							A(L(_.value.payslip.paid_on), 1)
						]),
						k("div", null, [
							b[42] ||= k("span", { class: "acc-muted acc-small" }, "Days", -1),
							b[43] ||= k("br", null, null, -1),
							A(L(_.value.payslip.days) + " in month · " + L(_.value.payslip.present) + " present · " + L(_.value.payslip.absent) + " absent · " + L(_.value.payslip.leave) + " leave", 1)
						])
					]),
					k("div", xl, [k("div", Sl, [k("table", Cl, [b[48] ||= k("thead", null, [k("tr", null, [k("th", null, "Earnings"), k("th", { class: "acc-num" }, "Amount")])], -1), k("tbody", null, [
						k("tr", null, [b[44] ||= k("td", null, "Basic salary", -1), k("td", wl, L(R(Y)(_.value.payslip.basic) || "0.00"), 1)]),
						k("tr", null, [b[45] ||= k("td", null, "Allowances", -1), k("td", Tl, L(R(Y)(_.value.payslip.allowances) || "0.00"), 1)]),
						k("tr", null, [b[46] ||= k("td", null, "Overtime or bonus", -1), k("td", El, L(R(Y)(_.value.payslip.overtime) || "0.00"), 1)]),
						k("tr", Dl, [b[47] ||= k("td", null, "Total earnings", -1), k("td", Ol, L(R(Y)(re.value) || "0.00"), 1)])
					])])]), k("div", kl, [k("table", Al, [b[54] ||= k("thead", null, [k("tr", null, [k("th", null, "Deductions"), k("th", { class: "acc-num" }, "Amount")])], -1), k("tbody", null, [
						k("tr", null, [b[49] ||= k("td", null, "Absent days", -1), k("td", jl, L(R(Y)(_.value.payslip.absent_deduction) || "0.00"), 1)]),
						k("tr", null, [b[50] ||= k("td", null, "Other deductions", -1), k("td", Ml, L(R(Y)(_.value.payslip.other_deduction) || "0.00"), 1)]),
						k("tr", null, [b[51] ||= k("td", null, "Income tax", -1), k("td", Nl, L(R(Y)(_.value.payslip.tax) || "0.00"), 1)]),
						k("tr", null, [b[52] ||= k("td", null, "Advance recovered", -1), k("td", Pl, L(R(Y)(_.value.payslip.advance_recovered) || "0.00"), 1)]),
						k("tr", Fl, [b[53] ||= k("td", null, "Total deductions", -1), k("td", Il, L(R(Y)(E.value) || "0.00"), 1)])
					])])])]),
					k("p", Ll, [
						b[55] ||= A("Net pay: ", -1),
						k("strong", null, L(R(J)(_.value.payslip.net)), 1),
						A(" · paid from " + L(_.value.payslip.paid_from), 1)
					]),
					_.value.payslip.notes ? (N(), O("p", Rl, L(_.value.payslip.notes), 1)) : D("", !0),
					b[56] ||= k("div", {
						class: "acc-row",
						style: {
							"margin-top": "48px",
							"justify-content": "space-between"
						}
					}, [k("span", null, "Employer signature: ____________________"), k("span", null, "Employee signature: ____________________")], -1)
				])) : D("", !0),
				k("section", { class: j(["acc-card", { "acc-print": g.value !== "view" }]) }, [k("div", zl, [k("div", null, [k("h2", null, "Payroll for " + L(m.value.month), 1), k("div", Bl, L(m.value.days) + " days in the month · net paid so far " + L(R(J)(ne.value)), 1)]), k("div", Vl, [U(k("input", {
					"onUpdate:modelValue": b[17] ||= (e) => p.value = e,
					type: "month",
					class: "acc-input",
					"aria-label": "Month",
					style: { width: "170px" },
					onChange: y
				}, null, 544), [[V, p.value]]), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: b[18] ||= (e) => R($)(h.value, `payroll-${m.value.month}`)
				}, "Export CSV")])]), k("div", Hl, [k("table", {
					ref_key: "table",
					ref: h,
					class: "acc-table"
				}, [b[59] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Employee"),
					k("th", { class: "acc-num" }, "Present"),
					k("th", { class: "acc-num" }, "Absent"),
					k("th", { class: "acc-num" }, "Leave"),
					k("th", { class: "acc-num" }, "Salary"),
					k("th", { class: "acc-num" }, "Deductions"),
					k("th", { class: "acc-num" }, "Net pay"),
					k("th", null, "Payslip"),
					k("th", { class: "acc-noprint" })
				])], -1), k("tbody", null, [(N(!0), O(s, null, I(m.value.rows, (e) => (N(), O("tr", { key: e.employee_id }, [
					k("td", null, L(e.name), 1),
					k("td", Ul, L(e.attendance.present), 1),
					k("td", Wl, L(e.attendance.absent), 1),
					k("td", Gl, L(e.attendance.leave), 1),
					e.payslip ? (N(), O(s, { key: 0 }, [
						k("td", Kl, L(R(Y)(e.payslip.basic + e.payslip.allowances + e.payslip.overtime)), 1),
						k("td", ql, L(R(Y)(e.payslip.absent_deduction + e.payslip.other_deduction + e.payslip.tax + e.payslip.advance_recovered)), 1),
						k("td", Jl, L(R(Y)(e.payslip.net) || "0.00"), 1),
						k("td", null, [e.payslip.voucher_id ? (N(), O("button", {
							key: 0,
							type: "button",
							class: "acc-link",
							onClick: (t) => R(G).openVoucher = e.payslip.voucher_id
						}, L(e.payslip.voucher), 9, Yl)) : D("", !0)])
					], 64)) : (N(), O(s, { key: 1 }, [
						k("td", Xl, L(R(Y)(e.suggested.basic + e.suggested.allowances)), 1),
						k("td", Zl, L(R(Y)(e.suggested.absent_deduction + e.suggested.tax + e.suggested.deduct_advance)), 1),
						k("td", Ql, L(R(Y)(e.suggested.basic + e.suggested.allowances - e.suggested.absent_deduction - e.suggested.tax - e.suggested.deduct_advance)), 1),
						b[57] ||= k("td", { class: "acc-muted" }, "Not paid yet", -1)
					], 64)),
					k("td", $l, [k("div", eu, [e.payslip ? (N(), O(s, { key: 0 }, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => w(e)
					}, "View", 8, tu), R(G).can.manage ? (N(), O("button", {
						key: 0,
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => te(e)
					}, "Cancel", 8, nu)) : D("", !0)], 64)) : R(G).can.post ? (N(), O("button", {
						key: 1,
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => S(e)
					}, "Make payslip", 8, ru)) : D("", !0)])])
				]))), 128)), m.value.rows.length ? D("", !0) : (N(), O("tr", iu, [...b[58] ||= [k("td", {
					colspan: "9",
					class: "acc-muted"
				}, "No employees yet. Add them under Employees.", -1)]]))])], 512)])], 2)
			], 64))
		]));
	}
}, ou = {
	key: 0,
	class: "acc-message acc-message-ok"
}, su = {
	key: 1,
	class: "acc-message acc-message-bad"
}, cu = { class: "acc-card" }, lu = { class: "acc-head" }, uu = { class: "acc-row" }, du = {
	class: "acc-field",
	style: { width: "130px" }
}, fu = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "200px"
	}
}, pu = {
	key: 0,
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center"
	}
}, mu = { class: "acc-table-wrap" }, hu = { class: "acc-table" }, gu = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, _u = {
	key: 0,
	class: "acc-row",
	style: {
		gap: "6px",
		"justify-content": "flex-end"
	}
}, vu = ["onClick"], yu = ["onClick"], bu = { key: 0 }, xu = {
	class: "acc-card acc-print",
	style: { "margin-top": "16px" }
}, Su = { class: "acc-head" }, Cu = { class: "acc-muted acc-small" }, wu = { class: "acc-row acc-noprint" }, Tu = { class: "acc-table-wrap" }, Eu = { class: "acc-group" }, Du = { colspan: "15" }, Ou = ["onUpdate:modelValue", "aria-label"], ku = { class: "acc-num" }, Au = { class: "acc-noprint" }, ju = ["onClick"], Mu = { class: "acc-total" }, Nu = { class: "acc-num" }, Pu = ["disabled"], Fu = {
	__name: "Budgets",
	emits: ["report"],
	setup(e, { emit: t }) {
		let n = t, r = [
			"Jan",
			"Feb",
			"Mar",
			"Apr",
			"May",
			"Jun",
			"Jul",
			"Aug",
			"Sep",
			"Oct",
			"Nov",
			"Dec"
		], i = F(""), a = F(""), o = P({
			open: !1,
			id: null,
			code: "",
			name: "",
			is_active: !0
		});
		function c(e = null) {
			i.value = "", a.value = "", Object.assign(o, e ? {
				open: !0,
				...e
			} : {
				open: !0,
				id: null,
				code: "",
				name: "",
				is_active: !0
			});
		}
		async function l() {
			let e = await q(o.id ? `cost-centres/${o.id}` : "cost-centres", {
				code: o.code,
				name: o.name,
				is_active: o.is_active
			});
			e.ok ? (G.costCentres = e.data.cost_centres, o.open = !1, a.value = "Cost centre saved.") : i.value = e.error;
		}
		async function u(e) {
			if (!window.confirm(`Delete cost centre ${e.code} ${e.name}?`)) return;
			i.value = "";
			let t = await q(`cost-centres/${e.id}/delete`);
			t.ok ? (G.costCentres = t.data.cost_centres, a.value = "Cost centre deleted.") : i.value = t.error;
		}
		let d = F(Number(G.today.slice(0, 4))), f = F([]), p = F(!1), m = F(null);
		async function h() {
			i.value = "";
			let e = await K("budgets", { year: d.value });
			e.ok ? f.value = e.data.rows.map((e) => ({
				...e,
				months: e.months.map((e) => e || "")
			})) : i.value = e.error;
		}
		let g = (e) => e.months.reduce((e, t) => e + (Number(t) > 0 ? Number(t) : 0), 0), _ = (e, t) => f.value.filter((e) => e.type === t).reduce((t, n) => t + (Number(n.months[e]) > 0 ? Number(n.months[e]) : 0), 0), v = T(() => [{
			type: "income",
			label: "Income",
			rows: f.value.filter((e) => e.type === "income")
		}, {
			type: "expense",
			label: "Costs and expenses",
			rows: f.value.filter((e) => e.type === "expense")
		}]);
		function y(e) {
			let t = window.prompt(`Budget for the whole of ${d.value}: ${e.code} ${e.name}`, g(e) || "");
			if (t === null) return;
			let n = Number(t);
			if (!Number.isFinite(n) || n < 0) {
				i.value = "Enter a number.";
				return;
			}
			let r = Math.floor(n / 12 * 100) / 100;
			e.months = e.months.map((e, t) => (t === 11 ? Math.round((n - r * 11) * 100) / 100 : r) || "");
		}
		async function b() {
			p.value = !0, i.value = "";
			let e = await q("budgets", {
				year: d.value,
				rows: f.value.map((e) => ({
					account_id: e.account_id,
					months: e.months.map((e) => Number(e) > 0 ? Number(e) : 0)
				}))
			});
			p.value = !1, e.ok ? a.value = `Budget for ${d.value} saved.` : i.value = e.error;
		}
		let x = () => n("report", {
			name: "budget",
			params: {
				from: `${d.value}-01-01`,
				to: G.today.startsWith(String(d.value)) ? G.today : `${d.value}-12-31`
			}
		}), ee = () => n("report", {
			name: "cost-centres",
			params: {}
		});
		return M(h), (e, t) => (N(), O("div", null, [
			a.value ? (N(), O("p", ou, L(a.value), 1)) : D("", !0),
			i.value ? (N(), O("p", su, L(i.value), 1)) : D("", !0),
			k("section", cu, [
				k("div", lu, [t[7] ||= k("div", null, [k("h2", null, "Cost centres"), k("div", { class: "acc-muted acc-small" }, "Branches, departments or projects. Pick one on a voucher line to see its own income and expense.")], -1), k("div", uu, [k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: ee
				}, "Cost centre report"), R(G).can.manage ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-primary acc-btn-small",
					onClick: t[0] ||= (e) => c()
				}, "New cost centre")) : D("", !0)])]),
				o.open ? (N(), O("form", {
					key: 0,
					class: "acc-row",
					style: { "margin-bottom": "12px" },
					onSubmit: W(l, ["prevent"])
				}, [
					k("label", du, [t[8] ||= k("span", null, "Code", -1), U(k("input", {
						"onUpdate:modelValue": t[1] ||= (e) => o.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "20",
						required: ""
					}, null, 512), [[V, o.code]])]),
					k("label", fu, [t[9] ||= k("span", null, "Name", -1), U(k("input", {
						"onUpdate:modelValue": t[2] ||= (e) => o.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[V, o.name]])]),
					o.id ? (N(), O("label", pu, [U(k("input", {
						"onUpdate:modelValue": t[3] ||= (e) => o.is_active = e,
						type: "checkbox"
					}, null, 512), [[z, o.is_active]]), t[10] ||= k("span", null, "In use", -1)])) : D("", !0),
					t[11] ||= k("button", {
						type: "submit",
						class: "acc-btn acc-btn-primary"
					}, "Save", -1),
					k("button", {
						type: "button",
						class: "acc-btn",
						onClick: t[4] ||= (e) => o.open = !1
					}, "Cancel")
				], 32)) : D("", !0),
				k("div", mu, [k("table", hu, [t[13] ||= k("thead", null, [k("tr", null, [
					k("th", { style: { width: "130px" } }, "Code"),
					k("th", null, "Name"),
					k("th")
				])], -1), k("tbody", null, [(N(!0), O(s, null, I(R(G).costCentres, (e) => (N(), O("tr", { key: e.id }, [
					k("td", null, L(e.code), 1),
					k("td", null, [A(L(e.name) + " ", 1), e.is_active ? D("", !0) : (N(), O("span", gu, "Not in use"))]),
					k("td", null, [R(G).can.manage ? (N(), O("div", _u, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => c(e)
					}, "Edit", 8, vu), k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => u(e)
					}, "Delete", 8, yu)])) : D("", !0)])
				]))), 128)), R(G).costCentres.length ? D("", !0) : (N(), O("tr", bu, [...t[12] ||= [k("td", {
					colspan: "3",
					class: "acc-muted"
				}, "No cost centres yet. They are optional.", -1)]]))])])])
			]),
			k("section", xu, [
				k("div", Su, [k("div", null, [k("h2", null, "Budget " + L(d.value), 1), k("div", Cu, L(R(G).organization) + " · a figure per account per month", 1)]), k("div", wu, [
					U(k("input", {
						"onUpdate:modelValue": t[5] ||= (e) => d.value = e,
						type: "number",
						min: "2000",
						max: "2100",
						class: "acc-input",
						"aria-label": "Year",
						style: { width: "110px" },
						onChange: h
					}, null, 544), [[
						V,
						d.value,
						void 0,
						{ number: !0 }
					]]),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: x
					}, "Budget against actual"),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: t[6] ||= (e) => R($)(m.value, `budget-${d.value}`)
					}, "Export CSV")
				])]),
				k("div", Tu, [k("table", {
					ref_key: "table",
					ref: m,
					class: "acc-table"
				}, [k("thead", null, [k("tr", null, [
					t[14] ||= k("th", { style: { "min-width": "220px" } }, "Account", -1),
					(N(), O(s, null, I(r, (e) => k("th", {
						key: e,
						class: "acc-num",
						style: { "min-width": "96px" }
					}, L(e), 1)), 64)),
					t[15] ||= k("th", {
						class: "acc-num",
						style: { "min-width": "110px" }
					}, "Year", -1),
					t[16] ||= k("th", { class: "acc-noprint" }, null, -1)
				])]), k("tbody", null, [(N(!0), O(s, null, I(v.value, (e) => (N(), O(s, { key: e.type }, [
					k("tr", Eu, [k("td", Du, L(e.label), 1)]),
					(N(!0), O(s, null, I(e.rows, (e) => (N(), O("tr", { key: e.account_id }, [
						k("td", null, L(e.code) + " " + L(e.name), 1),
						(N(), O(s, null, I(r, (t, n) => k("td", {
							key: t,
							class: "acc-num"
						}, [R(G).can.manage ? U((N(), O("input", {
							key: 0,
							"onUpdate:modelValue": (t) => e.months[n] = t,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num",
							"aria-label": `${e.name} ${t}`
						}, null, 8, Ou)), [[V, e.months[n]]]) : (N(), O(s, { key: 1 }, [A(L(R(Y)(e.months[n])), 1)], 64))])), 64)),
						k("td", ku, L(R(Y)(g(e))), 1),
						k("td", Au, [R(G).can.manage ? (N(), O("button", {
							key: 0,
							type: "button",
							class: "acc-btn acc-btn-small",
							onClick: (t) => y(e)
						}, "Spread", 8, ju)) : D("", !0)])
					]))), 128)),
					k("tr", Mu, [
						k("td", null, "Total " + L(e.label.toLowerCase()), 1),
						(N(), O(s, null, I(r, (t, n) => k("td", {
							key: t,
							class: "acc-num"
						}, L(R(Y)(_(n, e.type))), 1)), 64)),
						k("td", Nu, L(R(Y)(e.rows.reduce((e, t) => e + g(t), 0))), 1),
						t[17] ||= k("td", { class: "acc-noprint" }, null, -1)
					])
				], 64))), 128))])], 512)]),
				R(G).can.manage ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-primary acc-noprint",
					style: { "margin-top": "16px" },
					disabled: p.value,
					onClick: b
				}, L(p.value ? "Saving..." : "Save budget"), 9, Pu)) : D("", !0)
			])
		]));
	}
}, Iu = { class: "acc-row" }, Lu = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "220px"
	}
}, Ru = ["label"], zu = ["value"], Bu = {
	key: 0,
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "200px"
	}
}, Vu = ["value"], Hu = {
	key: 1,
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "280px"
	}
}, Uu = {
	key: 2,
	class: "acc-field",
	style: { width: "150px" }
}, Wu = {
	class: "acc-field",
	style: { width: "150px" }
}, Gu = ["disabled"], Ku = {
	key: 0,
	class: "acc-message acc-message-bad"
}, qu = { class: "acc-head" }, Ju = { class: "acc-muted acc-small" }, Yu = { class: "acc-row acc-noprint" }, Xu = {
	key: 0,
	class: "acc-table-wrap"
}, Zu = { class: "acc-table" }, Qu = ["onClick"], $u = { class: "acc-num" }, ed = { class: "acc-total" }, td = { class: "acc-num" }, nd = ["onClick"], rd = { class: "acc-num" }, id = { class: "acc-total" }, ad = ["onClick"], od = { class: "acc-num" }, sd = { class: "acc-total" }, cd = { class: "acc-num" }, ld = { class: "acc-total" }, ud = {
	key: 1,
	class: "acc-table-wrap"
}, dd = { class: "acc-table" }, fd = { class: "acc-group" }, pd = { colspan: "2" }, md = ["onClick"], hd = { class: "acc-total" }, gd = { class: "acc-num" }, _d = { class: "acc-total" }, vd = { class: "acc-num" }, yd = {
	key: 0,
	class: "acc-message acc-message-bad"
}, bd = {
	key: 2,
	class: "acc-table-wrap"
}, xd = { class: "acc-table" }, Sd = ["onClick"], Cd = { class: "acc-num" }, wd = { class: "acc-num" }, Td = { class: "acc-num" }, Ed = { class: "acc-num" }, Dd = { class: "acc-num" }, Od = { key: 0 }, kd = { class: "acc-num" }, Ad = { class: "acc-num" }, jd = { class: "acc-num" }, Md = { class: "acc-num" }, Nd = { class: "acc-num" }, Pd = {
	key: 3,
	class: "acc-table-wrap"
}, Fd = { class: "acc-table" }, Id = { class: "acc-num" }, Ld = { class: "acc-num" }, Rd = { class: "acc-group" }, zd = { class: "acc-num" }, Bd = { style: { "white-space": "nowrap" } }, Vd = ["onClick"], Hd = { class: "acc-num" }, Ud = { class: "acc-num" }, Wd = { class: "acc-num" }, Gd = { class: "acc-num" }, Kd = {
	key: 4,
	class: "acc-table-wrap"
}, qd = { class: "acc-table" }, Jd = ["onClick"], Yd = { class: "acc-num" }, Xd = { class: "acc-num" }, Zd = { class: "acc-num" }, Qd = { class: "acc-num" }, $d = { key: 0 }, ef = { class: "acc-num" }, tf = { class: "acc-num" }, nf = { class: "acc-num" }, rf = { class: "acc-num" }, af = { class: "acc-num" }, of = {
	class: "acc-small acc-muted",
	style: { margin: "8px 0 0" }
}, sf = { class: "acc-table-wrap" }, cf = { class: "acc-table" }, lf = ["onClick"], uf = { class: "acc-num" }, df = { class: "acc-num" }, ff = { class: "acc-num" }, pf = { class: "acc-table-wrap" }, mf = { class: "acc-table" }, hf = { class: "acc-num" }, gf = { class: "acc-num" }, _f = { class: "acc-num" }, vf = { key: 0 }, yf = { class: "acc-table-wrap" }, bf = { class: "acc-table" }, xf = ["onClick"], Sf = { class: "acc-num" }, Cf = { class: "acc-num" }, wf = { key: 0 }, Tf = { class: "acc-num" }, Ef = { class: "acc-table-wrap" }, Df = { class: "acc-table" }, Of = { class: "acc-num" }, kf = { class: "acc-tiles" }, Af = { class: "acc-tile" }, jf = { class: "acc-tile" }, Mf = { class: "acc-tile" }, Nf = { class: "acc-table-wrap" }, Pf = { class: "acc-table" }, Ff = ["onClick"], If = { class: "acc-num" }, Lf = { class: "acc-num" }, Rf = { class: "acc-num" }, zf = { class: "acc-num" }, Bf = { key: 0 }, Vf = { class: "acc-table-wrap" }, Hf = { class: "acc-table" }, Uf = { class: "acc-num" }, Wf = { class: "acc-num" }, Gf = { class: "acc-num" }, Kf = {
	key: 8,
	class: "acc-table-wrap"
}, qf = { class: "acc-table" }, Jf = { class: "acc-num" }, Yf = { class: "acc-num" }, Xf = { class: "acc-total" }, Zf = { class: "acc-num" }, Qf = {
	key: 9,
	class: "acc-table-wrap"
}, $f = { class: "acc-table" }, ep = { class: "acc-group" }, tp = { colspan: "5" }, np = ["onClick"], rp = { class: "acc-num" }, ip = { class: "acc-num" }, ap = { class: "acc-num" }, op = { class: "acc-total" }, sp = { class: "acc-num" }, cp = { class: "acc-num" }, lp = { key: 0 }, up = { class: "acc-num" }, dp = { class: "acc-num" }, fp = { class: "acc-num" }, pp = {
	key: 10,
	class: "acc-table-wrap"
}, mp = { class: "acc-table" }, hp = { class: "acc-group" }, gp = { class: "acc-num" }, _p = { class: "acc-num" }, vp = { class: "acc-num" }, yp = { style: { "padding-left": "28px" } }, bp = { class: "acc-num" }, xp = { class: "acc-num" }, Sp = { key: 0 }, Cp = { class: "acc-num" }, wp = { class: "acc-num" }, Tp = { class: "acc-num" }, Ep = {
	key: 11,
	class: "acc-table-wrap"
}, Dp = { class: "acc-table" }, Op = { class: "acc-group" }, kp = { style: { "white-space": "nowrap" } }, Ap = ["onClick"], jp = { colspan: "5" }, Mp = { class: "acc-num" }, Np = { class: "acc-num" }, Pp = { key: 0 }, Fp = { class: "acc-num" }, Ip = { class: "acc-num" }, Lp = {
	__name: "Reports",
	setup(e) {
		let t = [
			{
				group: "Statements",
				name: "profit-loss",
				label: "Profit and loss",
				needs: ["range"]
			},
			{
				group: "Statements",
				name: "balance-sheet",
				label: "Balance sheet",
				needs: ["asof"]
			},
			{
				group: "Statements",
				name: "trial-balance",
				label: "Trial balance",
				needs: ["range"]
			},
			{
				group: "Cash and bank",
				name: "cash-bank",
				label: "Daily cash and bank summary",
				needs: ["range"]
			},
			{
				group: "Cash and bank",
				name: "cash-book",
				label: "Cash book",
				needs: ["range", "account"],
				kinds: ["cash"],
				endpoint: "ledger"
			},
			{
				group: "Cash and bank",
				name: "bank-book",
				label: "Bank book",
				needs: ["range", "account"],
				kinds: ["bank"],
				endpoint: "ledger"
			},
			{
				group: "Ledgers",
				name: "ledger",
				label: "Account ledger",
				needs: ["range", "account"]
			},
			{
				group: "Ledgers",
				name: "party-ledger",
				label: "Party ledger (customer, supplier, employee)",
				needs: ["range", "party"]
			},
			{
				group: "Ledgers",
				name: "day-book",
				label: "Day book",
				needs: ["range"]
			},
			{
				group: "Parties",
				name: "receivables",
				label: "Receivables (who owes you)",
				needs: ["asof"]
			},
			{
				group: "Parties",
				name: "payables",
				label: "Payables (who you owe)",
				needs: ["asof"]
			},
			{
				group: "Trading",
				name: "sales",
				label: "Sales report",
				needs: ["range"]
			},
			{
				group: "Trading",
				name: "purchases",
				label: "Purchase report",
				needs: ["range"]
			},
			{
				group: "Trading",
				name: "income",
				label: "Income report",
				needs: ["range"]
			},
			{
				group: "Trading",
				name: "expenses",
				label: "Expense report",
				needs: ["range"]
			},
			{
				group: "Trading",
				name: "tax",
				label: "Sales tax summary",
				needs: ["range"]
			},
			{
				group: "Planning",
				name: "budget",
				label: "Budget against actual",
				needs: ["range"]
			},
			{
				group: "Planning",
				name: "cost-centres",
				label: "Cost centre report",
				needs: ["range"]
			}
		], n = [...new Set(t.map((e) => e.group))], r = P({
			name: "profit-loss",
			from: wn(),
			to: G.today,
			account_id: null,
			party: null
		}), i = F(null), a = F(""), o = F(""), c = F(!1), l = F(null), u = T(() => t.find((e) => e.name === r.name)), d = (e) => u.value.needs.includes(e), f = T(() => G.accounts.filter((e) => !u.value.kinds || u.value.kinds.includes(e.kind)));
		function p() {
			d("account") && !f.value.some((e) => e.id === r.account_id) && (r.account_id = f.value[0]?.id ?? null);
		}
		async function m() {
			if (o.value = "", p(), d("account") && !r.account_id) {
				o.value = "Choose an account.";
				return;
			}
			if (d("party") && !r.party) {
				o.value = "Choose a customer, supplier or employee.";
				return;
			}
			c.value = !0;
			let e = await K(`report/${u.value.endpoint || r.name}`, {
				from: d("range") ? r.from : null,
				to: r.to,
				account_id: d("account") ? r.account_id : null,
				party_type: d("party") ? r.party.type : null,
				party_id: d("party") ? r.party.id : null
			});
			c.value = !1, e.ok ? (i.value = e.data, a.value = r.name) : o.value = e.error;
		}
		function h(e) {
			r.name = e.name, Object.assign(r, e.params || {}), m();
		}
		function g(e) {
			e && h({
				name: "ledger",
				params: { account_id: e }
			});
		}
		function _(e) {
			e.id && h({
				name: "party-ledger",
				params: {
					party: {
						type: e.type,
						id: e.id,
						name: e.name
					},
					from: ""
				}
			});
		}
		let v = T(() => t.find((e) => e.name === a.value)?.label || ""), y = T(() => i.value ? i.value.as_of ? `As of ${i.value.as_of}` : i.value.from ? `${i.value.from} to ${i.value.to}` : `Up to ${i.value.to}` : ""), b = T(() => [
			"ledger",
			"cash-book",
			"bank-book",
			"party-ledger"
		].includes(a.value)), x = () => window.print();
		return M(() => {
			G.openReport ? (h(G.openReport), G.openReport = null) : m();
		}), H(() => G.openReport, (e) => {
			e && (h(e), G.openReport = null);
		}), (e, u) => (N(), O("div", null, [k("form", {
			class: "acc-card acc-noprint",
			onSubmit: W(m, ["prevent"])
		}, [k("div", Iu, [
			k("label", Lu, [u[6] ||= k("span", null, "Report", -1), U(k("select", {
				"onUpdate:modelValue": u[0] ||= (e) => r.name = e,
				class: "acc-select",
				onChange: p
			}, [(N(), O(s, null, I(n, (e) => k("optgroup", {
				key: e,
				label: e
			}, [(N(!0), O(s, null, I(t.filter((t) => t.group === e), (e) => (N(), O("option", {
				key: e.name,
				value: e.name
			}, L(e.label), 9, zu))), 128))], 8, Ru)), 64))], 544), [[B, r.name]])]),
			d("account") ? (N(), O("label", Bu, [u[7] ||= k("span", null, "Account", -1), U(k("select", {
				"onUpdate:modelValue": u[1] ||= (e) => r.account_id = e,
				class: "acc-select"
			}, [(N(!0), O(s, null, I(f.value, (e) => (N(), O("option", {
				key: e.id,
				value: e.id
			}, L(R(X)(e)), 9, Vu))), 128))], 512), [[B, r.account_id]])])) : D("", !0),
			d("party") ? (N(), O("div", Hu, [u[8] ||= k("span", null, "Party", -1), ue(or, {
				modelValue: r.party,
				"onUpdate:modelValue": u[2] ||= (e) => r.party = e
			}, null, 8, ["modelValue"])])) : D("", !0),
			d("range") ? (N(), O("label", Uu, [u[9] ||= k("span", null, "From", -1), U(k("input", {
				"onUpdate:modelValue": u[3] ||= (e) => r.from = e,
				type: "date",
				class: "acc-input"
			}, null, 512), [[V, r.from]])])) : D("", !0),
			k("label", Wu, [k("span", null, L(d("asof") ? "As of" : "To"), 1), U(k("input", {
				"onUpdate:modelValue": u[4] ||= (e) => r.to = e,
				type: "date",
				class: "acc-input",
				required: ""
			}, null, 512), [[V, r.to]])]),
			k("button", {
				type: "submit",
				class: "acc-btn acc-btn-primary",
				disabled: c.value
			}, L(c.value ? "Working..." : "Show"), 9, Gu)
		]), o.value ? (N(), O("p", Ku, L(o.value), 1)) : D("", !0)], 32), i.value ? (N(), O("section", {
			key: 0,
			ref_key: "results",
			ref: l,
			class: "acc-card acc-print"
		}, [k("div", qu, [k("div", null, [k("h2", null, L(v.value), 1), k("div", Ju, [
			A(L(R(G).organization) + " ", 1),
			i.value.account ? (N(), O(s, { key: 0 }, [A(" · " + L(i.value.account.code) + " " + L(i.value.account.name), 1)], 64)) : D("", !0),
			i.value.party ? (N(), O(s, { key: 1 }, [A(" · " + L(i.value.party.name), 1)], 64)) : D("", !0),
			A(" · " + L(y.value), 1)
		])]), k("div", Yu, [k("button", {
			type: "button",
			class: "acc-btn acc-btn-small",
			onClick: x
		}, "Print"), k("button", {
			type: "button",
			class: "acc-btn acc-btn-small",
			onClick: u[5] ||= (e) => R($)(l.value, a.value)
		}, "Export CSV")])]), a.value === "profit-loss" ? (N(), O("div", Xu, [k("table", Zu, [k("tbody", null, [
			u[13] ||= k("tr", { class: "acc-group" }, [k("td", { colspan: "2" }, "Income")], -1),
			(N(!0), O(s, null, I(i.value.income, (e) => (N(), O("tr", { key: e.id }, [k("td", null, [k("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, L(e.code) + " " + L(e.name), 9, Qu)]), k("td", $u, L(R(Y)(e.amount)), 1)]))), 128)),
			k("tr", ed, [u[10] ||= k("td", null, "Total income", -1), k("td", td, L(R(Y)(i.value.total_income) || "0.00"), 1)]),
			u[14] ||= k("tr", { class: "acc-group" }, [k("td", { colspan: "2" }, "Cost of goods sold")], -1),
			(N(!0), O(s, null, I(i.value.cost, (e) => (N(), O("tr", { key: e.id }, [k("td", null, [k("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, L(e.code) + " " + L(e.name), 9, nd)]), k("td", rd, L(R(Y)(e.amount)), 1)]))), 128)),
			k("tr", id, [u[11] ||= k("td", null, "Gross profit", -1), k("td", { class: j(["acc-num", { "acc-neg": i.value.gross_profit < 0 }]) }, L(R(Y)(i.value.gross_profit) || "0.00"), 3)]),
			u[15] ||= k("tr", { class: "acc-group" }, [k("td", { colspan: "2" }, "Expenses")], -1),
			(N(!0), O(s, null, I(i.value.expenses, (e) => (N(), O("tr", { key: e.id }, [k("td", null, [k("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, L(e.code) + " " + L(e.name), 9, ad)]), k("td", od, L(R(Y)(e.amount)), 1)]))), 128)),
			k("tr", sd, [u[12] ||= k("td", null, "Total expenses", -1), k("td", cd, L(R(Y)(i.value.total_expenses) || "0.00"), 1)]),
			k("tr", ld, [k("td", null, L(i.value.net_profit < 0 ? "Net loss" : "Net profit"), 1), k("td", { class: j(["acc-num", i.value.net_profit < 0 ? "acc-neg" : "acc-pos"]) }, L(R(Y)(Math.abs(i.value.net_profit)) || "0.00"), 3)])
		])])])) : a.value === "balance-sheet" ? (N(), O("div", ud, [k("table", dd, [k("tbody", null, [(N(!0), O(s, null, I([
			[
				"Assets",
				i.value.assets,
				i.value.total_assets
			],
			[
				"Liabilities",
				i.value.liabilities,
				i.value.total_liabilities
			],
			[
				"Owner equity",
				i.value.equity,
				i.value.total_equity
			]
		], ([e, t, n]) => (N(), O(s, { key: e }, [
			k("tr", fd, [k("td", pd, L(e), 1)]),
			(N(!0), O(s, null, I(t, (e) => (N(), O("tr", { key: e.name }, [k("td", null, [e.id ? (N(), O("button", {
				key: 0,
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, L(e.code) + " " + L(e.name), 9, md)) : (N(), O(s, { key: 1 }, [A(L(e.name), 1)], 64))]), k("td", { class: j(["acc-num", { "acc-neg": e.amount < 0 }]) }, L(R(Y)(e.amount)), 3)]))), 128)),
			k("tr", hd, [k("td", null, "Total " + L(e.toLowerCase()), 1), k("td", gd, L(R(Y)(n) || "0.00"), 1)])
		], 64))), 128)), k("tr", _d, [u[16] ||= k("td", null, "Liabilities plus equity", -1), k("td", vd, L(R(Y)(i.value.total_liabilities + i.value.total_equity) || "0.00"), 1)])])]), i.value.balanced ? D("", !0) : (N(), O("p", yd, "The two sides do not match. Check for a voucher posted outside Accounts."))])) : a.value === "trial-balance" ? (N(), O("div", bd, [k("table", xd, [
			u[19] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Code"),
				k("th", null, "Account"),
				k("th", { class: "acc-num" }, "Opening"),
				k("th", { class: "acc-num" }, "Debit"),
				k("th", { class: "acc-num" }, "Credit"),
				k("th", { class: "acc-num" }, "Closing debit"),
				k("th", { class: "acc-num" }, "Closing credit")
			])], -1),
			k("tbody", null, [(N(!0), O(s, null, I(i.value.rows, (e) => (N(), O("tr", { key: e.id }, [
				k("td", null, L(e.code), 1),
				k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => g(e.id)
				}, L(e.name), 9, Sd)]),
				k("td", Cd, L(R(Y)(e.opening)), 1),
				k("td", wd, L(R(Y)(e.debit)), 1),
				k("td", Td, L(R(Y)(e.credit)), 1),
				k("td", Ed, L(R(Y)(e.closing_debit)), 1),
				k("td", Dd, L(R(Y)(e.closing_credit)), 1)
			]))), 128)), i.value.rows.length ? D("", !0) : (N(), O("tr", Od, [...u[17] ||= [k("td", {
				colspan: "7",
				class: "acc-muted"
			}, "Nothing posted in this period.", -1)]]))]),
			k("tfoot", null, [k("tr", null, [
				u[18] ||= k("td", { colspan: "2" }, "Total", -1),
				k("td", kd, L(R(Y)(i.value.totals.opening)), 1),
				k("td", Ad, L(R(Y)(i.value.totals.debit)), 1),
				k("td", jd, L(R(Y)(i.value.totals.credit)), 1),
				k("td", Md, L(R(Y)(i.value.totals.closing_debit)), 1),
				k("td", Nd, L(R(Y)(i.value.totals.closing_credit)), 1)
			])])
		])])) : b.value ? (N(), O("div", Pd, [k("table", Fd, [
			k("thead", null, [k("tr", null, [
				u[20] ||= k("th", null, "Date", -1),
				u[21] ||= k("th", null, "Voucher", -1),
				u[22] ||= k("th", null, "Type", -1),
				k("th", null, L(a.value === "party-ledger" ? "Account" : "Party"), 1),
				u[23] ||= k("th", null, "Details", -1),
				k("th", Id, L(a.value === "cash-book" || a.value === "bank-book" ? "Received" : "Debit"), 1),
				k("th", Ld, L(a.value === "cash-book" || a.value === "bank-book" ? "Paid" : "Credit"), 1),
				u[24] ||= k("th", { class: "acc-num" }, "Balance", -1)
			])]),
			k("tbody", null, [k("tr", Rd, [u[25] ||= k("td", { colspan: "7" }, "Opening balance", -1), k("td", zd, L(R(Y)(i.value.opening) || "0.00"), 1)]), (N(!0), O(s, null, I(i.value.rows, (e, t) => (N(), O("tr", { key: t }, [
				k("td", Bd, L(e.date), 1),
				k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => R(G).openVoucher = e.voucher_id
				}, L(e.number), 9, Vd)]),
				k("td", null, L(R(Q)(e.type)), 1),
				k("td", null, L(a.value === "party-ledger" ? e.account : e.party), 1),
				k("td", null, L(e.text), 1),
				k("td", Hd, L(R(Y)(e.debit)), 1),
				k("td", Ud, L(R(Y)(e.credit)), 1),
				k("td", { class: j(["acc-num", { "acc-neg": e.balance < 0 }]) }, L(R(Y)(e.balance) || "0.00"), 3)
			]))), 128))]),
			k("tfoot", null, [k("tr", null, [
				u[26] ||= k("td", { colspan: "5" }, "Closing balance", -1),
				k("td", Wd, L(R(Y)(i.value.debit)), 1),
				k("td", Gd, L(R(Y)(i.value.credit)), 1),
				k("td", { class: j(["acc-num", { "acc-neg": i.value.closing < 0 }]) }, L(R(Y)(i.value.closing) || "0.00"), 3)
			])])
		]), u[27] ||= k("p", {
			class: "acc-small acc-muted",
			style: { margin: "8px 0 0" }
		}, " A positive balance is a debit balance (money you hold or are owed); a negative one is a credit balance (money you owe). ", -1)])) : a.value === "receivables" || a.value === "payables" ? (N(), O("div", Kd, [k("table", qd, [
			k("thead", null, [k("tr", null, [
				k("th", null, L(a.value === "receivables" ? "Customer" : "Supplier"), 1),
				u[28] ||= k("th", { class: "acc-num" }, "0-30 days", -1),
				u[29] ||= k("th", { class: "acc-num" }, "31-60", -1),
				u[30] ||= k("th", { class: "acc-num" }, "61-90", -1),
				u[31] ||= k("th", { class: "acc-num" }, "Over 90", -1),
				u[32] ||= k("th", { class: "acc-num" }, "Balance", -1)
			])]),
			k("tbody", null, [(N(!0), O(s, null, I(i.value.rows, (e, t) => (N(), O("tr", { key: t }, [
				k("td", null, [e.id ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => _(e)
				}, L(e.name), 9, Jd)) : (N(), O(s, { key: 1 }, [A(L(e.name), 1)], 64))]),
				k("td", Yd, L(R(Y)(e.b0)), 1),
				k("td", Xd, L(R(Y)(e.b30)), 1),
				k("td", Zd, L(R(Y)(e.b60)), 1),
				k("td", Qd, L(R(Y)(e.b90)), 1),
				k("td", { class: j(["acc-num", { "acc-neg": e.balance < 0 }]) }, L(R(Y)(e.balance)), 3)
			]))), 128)), i.value.rows.length ? D("", !0) : (N(), O("tr", $d, [...u[33] ||= [k("td", {
				colspan: "6",
				class: "acc-muted"
			}, "Nothing outstanding.", -1)]]))]),
			k("tfoot", null, [k("tr", null, [
				u[34] ||= k("td", null, "Total", -1),
				k("td", ef, L(R(Y)(i.value.totals.b0)), 1),
				k("td", tf, L(R(Y)(i.value.totals.b30)), 1),
				k("td", nf, L(R(Y)(i.value.totals.b60)), 1),
				k("td", rf, L(R(Y)(i.value.totals.b90)), 1),
				k("td", af, L(R(Y)(i.value.totals.balance) || "0.00"), 1)
			])])
		]), k("p", of, " A negative balance is an advance: " + L(a.value === "receivables" ? "the customer paid more than billed" : "you paid more than billed") + ". ", 1)])) : a.value === "cash-bank" ? (N(), O(s, { key: 5 }, [
			k("div", sf, [k("table", cf, [u[35] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Account"),
				k("th", { class: "acc-num" }, "Opening"),
				k("th", { class: "acc-num" }, "Received"),
				k("th", { class: "acc-num" }, "Paid"),
				k("th", { class: "acc-num" }, "Closing")
			])], -1), k("tbody", null, [(N(!0), O(s, null, I(i.value.accounts, (e) => (N(), O("tr", { key: e.id }, [
				k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => g(e.id)
				}, L(e.code) + " " + L(e.name), 9, lf)]),
				k("td", uf, L(R(Y)(e.opening) || "0.00"), 1),
				k("td", df, L(R(Y)(e.received)), 1),
				k("td", ff, L(R(Y)(e.paid)), 1),
				k("td", { class: j(["acc-num", { "acc-neg": e.closing < 0 }]) }, L(R(Y)(e.closing) || "0.00"), 3)
			]))), 128))])])]),
			u[38] ||= k("h3", null, "Day by day (all cash and bank accounts)", -1),
			k("div", pf, [k("table", mf, [u[37] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Date"),
				k("th", { class: "acc-num" }, "Opening"),
				k("th", { class: "acc-num" }, "Received"),
				k("th", { class: "acc-num" }, "Paid"),
				k("th", { class: "acc-num" }, "Closing")
			])], -1), k("tbody", null, [(N(!0), O(s, null, I(i.value.days, (e) => (N(), O("tr", { key: e.date }, [
				k("td", null, L(e.date), 1),
				k("td", hf, L(R(Y)(e.opening) || "0.00"), 1),
				k("td", gf, L(R(Y)(e.received)), 1),
				k("td", _f, L(R(Y)(e.paid)), 1),
				k("td", { class: j(["acc-num", { "acc-neg": e.closing < 0 }]) }, L(R(Y)(e.closing) || "0.00"), 3)
			]))), 128)), i.value.days.length ? D("", !0) : (N(), O("tr", vf, [...u[36] ||= [k("td", {
				colspan: "5",
				class: "acc-muted"
			}, "No cash or bank movement in this period.", -1)]]))])])])
		], 64)) : a.value === "income" || a.value === "expenses" ? (N(), O(s, { key: 6 }, [
			k("div", yf, [k("table", bf, [
				u[42] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Account"),
					k("th", { class: "acc-num" }, "Amount"),
					k("th", { class: "acc-num" }, "Share")
				])], -1),
				k("tbody", null, [(N(!0), O(s, null, I(i.value.rows, (e) => (N(), O("tr", { key: e.id }, [
					k("td", null, [k("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => g(e.id)
					}, L(e.code) + " " + L(e.name), 9, xf)]),
					k("td", Sf, L(R(Y)(e.amount)), 1),
					k("td", Cf, L(i.value.total ? `${Math.round(e.amount / i.value.total * 100)}%` : ""), 1)
				]))), 128)), i.value.rows.length ? D("", !0) : (N(), O("tr", wf, [...u[39] ||= [k("td", {
					colspan: "3",
					class: "acc-muted"
				}, "Nothing in this period.", -1)]]))]),
				k("tfoot", null, [k("tr", null, [
					u[40] ||= k("td", null, "Total", -1),
					k("td", Tf, L(R(Y)(i.value.total) || "0.00"), 1),
					u[41] ||= k("td", null, null, -1)
				])])
			])]),
			u[44] ||= k("h3", null, "By month", -1),
			k("div", Ef, [k("table", Df, [u[43] ||= k("thead", null, [k("tr", null, [k("th", null, "Month"), k("th", { class: "acc-num" }, "Amount")])], -1), k("tbody", null, [(N(!0), O(s, null, I(i.value.months, (e) => (N(), O("tr", { key: e.month }, [k("td", null, L(e.month), 1), k("td", Of, L(R(Y)(e.amount)), 1)]))), 128))])])])
		], 64)) : a.value === "sales" || a.value === "purchases" ? (N(), O(s, { key: 7 }, [
			k("div", kf, [
				k("div", Af, [k("span", null, L(a.value === "sales" ? "Sales" : "Purchases") + " (" + L(i.value.count) + ")", 1), k("strong", null, L(R(J)(i.value.gross)), 1)]),
				k("div", jf, [u[45] ||= k("span", null, "Returns", -1), k("strong", null, L(R(J)(i.value.returns)), 1)]),
				k("div", Mf, [u[46] ||= k("span", null, "Net", -1), k("strong", null, L(R(J)(i.value.net)), 1)])
			]),
			k("h3", null, "By " + L(a.value === "sales" ? "customer" : "supplier"), 1),
			k("div", Nf, [k("table", Pf, [k("thead", null, [k("tr", null, [
				k("th", null, L(a.value === "sales" ? "Customer" : "Supplier"), 1),
				u[47] ||= k("th", { class: "acc-num" }, "Bills", -1),
				u[48] ||= k("th", { class: "acc-num" }, "Amount", -1),
				u[49] ||= k("th", { class: "acc-num" }, "Returns", -1),
				u[50] ||= k("th", { class: "acc-num" }, "Net", -1)
			])]), k("tbody", null, [(N(!0), O(s, null, I(i.value.rows, (e, t) => (N(), O("tr", { key: t }, [
				k("td", null, [e.id ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => _(e)
				}, L(e.name), 9, Ff)) : (N(), O(s, { key: 1 }, [A(L(e.name), 1)], 64))]),
				k("td", If, L(e.count), 1),
				k("td", Lf, L(R(Y)(e.gross)), 1),
				k("td", Rf, L(R(Y)(e.returns)), 1),
				k("td", zf, L(R(Y)(e.net)), 1)
			]))), 128)), i.value.rows.length ? D("", !0) : (N(), O("tr", Bf, [...u[51] ||= [k("td", {
				colspan: "5",
				class: "acc-muted"
			}, "Nothing in this period.", -1)]]))])])]),
			u[53] ||= k("h3", null, "By day", -1),
			k("div", Vf, [k("table", Hf, [u[52] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Date"),
				k("th", { class: "acc-num" }, "Amount"),
				k("th", { class: "acc-num" }, "Returns"),
				k("th", { class: "acc-num" }, "Net")
			])], -1), k("tbody", null, [(N(!0), O(s, null, I(i.value.days, (e) => (N(), O("tr", { key: e.date }, [
				k("td", null, L(e.date), 1),
				k("td", Uf, L(R(Y)(e.gross)), 1),
				k("td", Wf, L(R(Y)(e.returns)), 1),
				k("td", Gf, L(R(Y)(e.net)), 1)
			]))), 128))])])])
		], 64)) : a.value === "tax" ? (N(), O("div", Kf, [k("table", qf, [k("tbody", null, [
			k("tr", null, [u[54] ||= k("td", null, "Tax charged on sales", -1), k("td", Jf, L(R(Y)(i.value.output) || "0.00"), 1)]),
			k("tr", null, [u[55] ||= k("td", null, "Tax paid on purchases", -1), k("td", Yf, L(R(Y)(i.value.input) || "0.00"), 1)]),
			k("tr", Xf, [k("td", null, L(i.value.payable < 0 ? "Refundable" : "Payable"), 1), k("td", Zf, L(R(Y)(Math.abs(i.value.payable)) || "0.00"), 1)])
		])])])) : a.value === "budget" ? (N(), O("div", Qf, [k("table", $f, [
			u[61] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Account"),
				k("th", { class: "acc-num" }, "Budget"),
				k("th", { class: "acc-num" }, "Actual"),
				k("th", { class: "acc-num" }, "Better or worse"),
				k("th", { class: "acc-num" }, "Used")
			])], -1),
			k("tbody", null, [(N(), O(s, null, I(["income", "expense"], (e) => (N(), O(s, { key: e }, [
				k("tr", ep, [k("td", tp, L(e === "income" ? "Income" : "Costs and expenses"), 1)]),
				(N(!0), O(s, null, I(i.value.rows.filter((t) => t.type === e), (e) => (N(), O("tr", { key: e.id }, [
					k("td", null, [k("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => g(e.id)
					}, L(e.code) + " " + L(e.name), 9, np)]),
					k("td", rp, L(R(Y)(e.budget)), 1),
					k("td", ip, L(R(Y)(e.actual)), 1),
					k("td", { class: j(["acc-num", e.variance < 0 ? "acc-neg" : "acc-pos"]) }, L(R(Y)(e.variance)), 3),
					k("td", ap, L(e.used === null ? "" : `${e.used}%`), 1)
				]))), 128)),
				k("tr", op, [
					k("td", null, "Total " + L(e === "income" ? "income" : "costs and expenses"), 1),
					k("td", sp, L(R(Y)(i.value[`${e}_budget`]) || "0.00"), 1),
					k("td", cp, L(R(Y)(i.value[`${e}_actual`]) || "0.00"), 1),
					u[56] ||= k("td", null, null, -1),
					u[57] ||= k("td", null, null, -1)
				])
			], 64))), 64)), i.value.rows.length ? D("", !0) : (N(), O("tr", lp, [...u[58] ||= [k("td", {
				colspan: "5",
				class: "acc-muted"
			}, "No budget and nothing posted in this period.", -1)]]))]),
			k("tfoot", null, [k("tr", null, [
				u[59] ||= k("td", null, "Profit", -1),
				k("td", up, L(R(Y)(i.value.profit_budget) || "0.00"), 1),
				k("td", dp, L(R(Y)(i.value.profit_actual) || "0.00"), 1),
				k("td", fp, L(R(Y)(i.value.profit_actual - i.value.profit_budget)), 1),
				u[60] ||= k("td", null, null, -1)
			])])
		])])) : a.value === "cost-centres" ? (N(), O("div", pp, [k("table", mp, [
			u[65] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Cost centre"),
				k("th", { class: "acc-num" }, "Income"),
				k("th", { class: "acc-num" }, "Costs and expenses"),
				k("th", { class: "acc-num" }, "Net")
			])], -1),
			k("tbody", null, [(N(!0), O(s, null, I(i.value.rows, (e, t) => (N(), O(s, { key: t }, [k("tr", hp, [
				k("td", null, L(e.code) + " " + L(e.name), 1),
				k("td", gp, L(R(Y)(e.income)), 1),
				k("td", _p, L(R(Y)(e.expense)), 1),
				k("td", vp, L(R(Y)(e.net)), 1)
			]), (N(!0), O(s, null, I(e.accounts, (e) => (N(), O("tr", { key: `${t}-${e.id}` }, [
				k("td", yp, L(e.code) + " " + L(e.name), 1),
				k("td", bp, L(e.type === "income" ? R(Y)(e.amount) : ""), 1),
				k("td", xp, L(e.type === "expense" ? R(Y)(e.amount) : ""), 1),
				u[62] ||= k("td", null, null, -1)
			]))), 128))], 64))), 128)), i.value.rows.length ? D("", !0) : (N(), O("tr", Sp, [...u[63] ||= [k("td", {
				colspan: "4",
				class: "acc-muted"
			}, "Nothing posted in this period.", -1)]]))]),
			k("tfoot", null, [k("tr", null, [
				u[64] ||= k("td", null, "Total", -1),
				k("td", Cp, L(R(Y)(i.value.total_income) || "0.00"), 1),
				k("td", wp, L(R(Y)(i.value.total_expense) || "0.00"), 1),
				k("td", Tp, L(R(Y)(i.value.total_net) || "0.00"), 1)
			])])
		])])) : a.value === "day-book" ? (N(), O("div", Ep, [k("table", Dp, [
			u[70] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Date"),
				k("th", null, "Voucher"),
				k("th", null, "Account"),
				k("th", null, "Party"),
				k("th", null, "Details"),
				k("th", { class: "acc-num" }, "Debit"),
				k("th", { class: "acc-num" }, "Credit")
			])], -1),
			k("tbody", null, [(N(!0), O(s, null, I(i.value.rows, (e) => (N(), O(s, { key: e.id }, [k("tr", Op, [
				k("td", kp, L(e.date), 1),
				k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => R(G).openVoucher = e.id
				}, L(e.number), 9, Ap)]),
				k("td", jp, [A(L(R(Q)(e.type)), 1), e.narration ? (N(), O(s, { key: 0 }, [A(" · " + L(e.narration), 1)], 64)) : D("", !0)])
			]), (N(!0), O(s, null, I(e.lines, (t, n) => (N(), O("tr", { key: `${e.id}-${n}` }, [
				u[66] ||= k("td", null, null, -1),
				u[67] ||= k("td", null, null, -1),
				k("td", null, L(t.account), 1),
				k("td", null, L(t.party), 1),
				k("td", null, L(t.memo), 1),
				k("td", Mp, L(R(Y)(t.debit)), 1),
				k("td", Np, L(R(Y)(t.credit)), 1)
			]))), 128))], 64))), 128)), i.value.rows.length ? D("", !0) : (N(), O("tr", Pp, [...u[68] ||= [k("td", {
				colspan: "7",
				class: "acc-muted"
			}, "Nothing posted in this period.", -1)]]))]),
			k("tfoot", null, [k("tr", null, [
				u[69] ||= k("td", { colspan: "5" }, "Total", -1),
				k("td", Fp, L(R(Y)(i.value.total)), 1),
				k("td", Ip, L(R(Y)(i.value.total)), 1)
			])])
		])])) : D("", !0)], 512)) : D("", !0)]));
	}
}, Rp = { class: "acc-grid" }, zp = { class: "acc-field" }, Bp = { class: "acc-field" }, Vp = ["value"], Hp = { class: "acc-field" }, Up = ["value"], Wp = { class: "acc-field" }, Gp = ["value"], Kp = ["onUpdate:modelValue"], qp = { class: "acc-card" }, Jp = ["disabled"], Yp = ["disabled"], Xp = {
	__name: "Settings",
	setup(e) {
		let t = [
			"January",
			"February",
			"March",
			"April",
			"May",
			"June",
			"July",
			"August",
			"September",
			"October",
			"November",
			"December"
		], n = [
			["sales", "Sales (orders and counter sales)"],
			["payments", "Customer payments and refunds"],
			["purchases", "Goods received on purchase orders"],
			["returns", "Sales returns"],
			["adjustments", "Stock corrections, damage and loss"]
		], r = P({
			lock_date: G.settings.lock_date || "",
			fiscal_start_month: G.settings.fiscal_start_month || 7,
			auto: { ...G.settings.auto },
			cash_account_id: G.settings.cash_account_id || null,
			bank_account_id: G.settings.bank_account_id || null
		}), i = F(null), a = F(""), o = (e, t) => {
			i.value = {
				ok: e,
				text: t
			};
		};
		async function c() {
			let e = await q("settings", {
				...r,
				lock_date: r.lock_date || null
			});
			e.ok ? (G.settings = e.data.settings, o(!0, "Settings saved.")) : o(!1, e.error);
		}
		async function l() {
			a.value = "sync";
			let e = await q("sync");
			if (a.value = "", !e.ok) {
				o(!1, e.error);
				return;
			}
			let t = e.data.read;
			o(!0, `Checked ${t.order} sales, ${t.payment} payments, ${t.purchase_order} purchase orders, ${t.return} returns and ${t.adjustment} stock adjustments. Their vouchers are up to date.`);
		}
		async function u() {
			a.value = "stock";
			let e = await q("opening-stock");
			a.value = "", e.ok ? o(!0, e.data.posted ? `Inventory account changed by ${J(e.data.difference)} to match stock worth ${J(e.data.stock_value)}.` : `Inventory already matches the stock value of ${J(e.data.stock_value)}.`) : o(!1, e.error);
		}
		return (e, o) => (N(), O("div", null, [
			i.value ? (N(), O("p", {
				key: 0,
				class: j(["acc-message", i.value.ok ? "acc-message-ok" : "acc-message-bad"])
			}, L(i.value.text), 3)) : D("", !0),
			k("form", {
				class: "acc-card",
				onSubmit: W(c, ["prevent"])
			}, [
				o[10] ||= k("h2", null, "Books", -1),
				k("div", Rp, [
					k("label", zp, [o[4] ||= k("span", null, "Books closed up to (nothing can be posted or voided on or before this date)", -1), U(k("input", {
						"onUpdate:modelValue": o[0] ||= (e) => r.lock_date = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, r.lock_date]])]),
					k("label", Bp, [o[5] ||= k("span", null, "Financial year starts in", -1), U(k("select", {
						"onUpdate:modelValue": o[1] ||= (e) => r.fiscal_start_month = e,
						class: "acc-select"
					}, [(N(), O(s, null, I(t, (e, t) => k("option", {
						key: e,
						value: t + 1
					}, L(e), 9, Vp)), 64))], 512), [[
						B,
						r.fiscal_start_month,
						void 0,
						{ number: !0 }
					]])]),
					k("label", Hp, [o[7] ||= k("span", null, "Cash sales go into", -1), U(k("select", {
						"onUpdate:modelValue": o[2] ||= (e) => r.cash_account_id = e,
						class: "acc-select"
					}, [o[6] ||= k("option", { value: null }, "Cash in hand (default)", -1), (N(!0), O(s, null, I(R(Z)((e) => e.kind === "cash"), (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Up))), 128))], 512), [[B, r.cash_account_id]])]),
					k("label", Wp, [o[9] ||= k("span", null, "Card, transfer and cheque payments go into", -1), U(k("select", {
						"onUpdate:modelValue": o[3] ||= (e) => r.bank_account_id = e,
						class: "acc-select"
					}, [o[8] ||= k("option", { value: null }, "Bank account (default)", -1), (N(!0), O(s, null, I(R(Z)((e) => e.kind === "bank"), (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Gp))), 128))], 512), [[B, r.bank_account_id]])])
				]),
				o[11] ||= k("h3", null, "Post automatically", -1),
				(N(), O(s, null, I(n, ([e, t]) => k("label", {
					key: e,
					style: {
						display: "flex",
						gap: "8px",
						"align-items": "center",
						"margin-top": "6px"
					}
				}, [U(k("input", {
					"onUpdate:modelValue": (t) => r.auto[e] = t,
					type: "checkbox"
				}, null, 8, Kp), [[z, r.auto[e]]]), k("span", null, L(t), 1)])), 64)),
				o[12] ||= k("div", {
					class: "acc-row",
					style: { "margin-top": "16px" }
				}, [k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Save settings")], -1)
			], 32),
			k("section", qp, [
				o[13] ||= k("h2", null, "Catch up", -1),
				o[14] ||= k("p", {
					class: "acc-muted",
					style: { margin: "0 0 12px" }
				}, " Posts vouchers for sales, payments, purchases, returns and stock corrections that have none yet, for example records made before Accounts was switched on. Safe to run again. ", -1),
				k("button", {
					type: "button",
					class: "acc-btn",
					disabled: a.value !== "",
					onClick: l
				}, L(a.value === "sync" ? "Working..." : "Post missing vouchers"), 9, Jp),
				o[15] ||= k("h3", null, "Opening stock", -1),
				o[16] ||= k("p", {
					class: "acc-muted",
					style: { margin: "0 0 12px" }
				}, " Sets the Inventory account to what the stock on hand is worth at purchase price, against Opening balance equity. Use it once when you start, after products and their costs are entered. ", -1),
				k("button", {
					type: "button",
					class: "acc-btn",
					disabled: a.value !== "",
					onClick: u
				}, L(a.value === "stock" ? "Working..." : "Match inventory to stock value"), 9, Yp)
			])
		]));
	}
}, Zp = { class: "acc-dialog acc-print" }, Qp = {
	key: 0,
	class: "acc-message acc-message-bad"
}, $p = {
	key: 1,
	class: "acc-muted"
}, em = { class: "acc-head" }, tm = { class: "acc-badge" }, nm = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, rm = { class: "acc-grid" }, im = { key: 0 }, am = { key: 1 }, om = { key: 2 }, sm = {
	key: 0,
	style: { margin: "12px 0 0" }
}, cm = {
	key: 1,
	class: "acc-message acc-message-bad"
}, lm = {
	class: "acc-table-wrap",
	style: { "margin-top": "12px" }
}, um = { class: "acc-table" }, dm = { key: 0 }, fm = {
	key: 1,
	class: "acc-num"
}, pm = { key: 0 }, mm = {
	key: 1,
	class: "acc-num"
}, hm = { class: "acc-num" }, gm = { class: "acc-num" }, _m = ["colspan"], vm = { class: "acc-num" }, ym = { class: "acc-num" }, bm = {
	key: 2,
	class: "acc-muted acc-small",
	style: { "margin-top": "12px" }
}, xm = {
	key: 3,
	class: "acc-noprint",
	style: { "margin-top": "16px" }
}, Sm = {
	key: 1,
	class: "acc-row"
}, Cm = {
	class: "acc-field",
	style: { flex: "1" }
}, wm = {
	__name: "VoucherDialog",
	setup(e) {
		let t = F(null), n = F(""), r = F(""), i = F(!1), a = T(() => (t.value?.lines || []).some((e) => e.cost_centre_id));
		async function o() {
			t.value = null, n.value = "";
			let e = await K(`vouchers/${G.openVoucher}`);
			e.ok ? t.value = e.data : n.value = e.error;
		}
		async function c() {
			if (!r.value.trim()) {
				n.value = "Write the reason for voiding.";
				return;
			}
			let e = await q(`vouchers/${t.value.id}/void`, { reason: r.value });
			e.ok ? (t.value = e.data.voucher, i.value = !1, r.value = "", n.value = "", G.voucherChanged = Date.now()) : n.value = e.error;
		}
		function l() {
			G.openVoucher = null;
		}
		let u = () => window.print();
		return M(o), H(() => G.openVoucher, (e) => e && o()), (e, o) => (N(), O("div", {
			class: "acc-overlay",
			role: "dialog",
			"aria-modal": "true",
			onClick: W(l, ["self"])
		}, [k("div", Zp, [
			n.value ? (N(), O("p", Qp, L(n.value), 1)) : D("", !0),
			!t.value && !n.value ? (N(), O("p", $p, "Loading...")) : D("", !0),
			t.value ? (N(), O(s, { key: 2 }, [
				k("div", em, [k("h2", null, [
					A(L(t.value.number) + " ", 1),
					k("span", tm, L(R(Q)(t.value.type)), 1),
					t.value.status === "void" ? (N(), O("span", nm, "Void")) : D("", !0)
				]), k("div", { class: "acc-row acc-noprint" }, [k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: u
				}, "Print"), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: l
				}, "Close")])]),
				k("div", rm, [
					k("div", null, [
						o[3] ||= k("span", { class: "acc-muted acc-small" }, "Date", -1),
						o[4] ||= k("br", null, null, -1),
						A(L(t.value.date), 1)
					]),
					k("div", null, [
						o[5] ||= k("span", { class: "acc-muted acc-small" }, "Amount", -1),
						o[6] ||= k("br", null, null, -1),
						A(L(R(J)(t.value.amount)), 1)
					]),
					t.value.payee ? (N(), O("div", im, [
						o[7] ||= k("span", { class: "acc-muted acc-small" }, "Party", -1),
						o[8] ||= k("br", null, null, -1),
						A(L(t.value.payee), 1)
					])) : D("", !0),
					t.value.reference ? (N(), O("div", am, [
						o[9] ||= k("span", { class: "acc-muted acc-small" }, "Reference", -1),
						o[10] ||= k("br", null, null, -1),
						A(L(t.value.reference), 1)
					])) : D("", !0),
					t.value.currency ? (N(), O("div", om, [
						o[11] ||= k("span", { class: "acc-muted acc-small" }, "Entered in", -1),
						o[12] ||= k("br", null, null, -1),
						A(L(t.value.currency) + " at " + L(t.value.rate), 1)
					])) : D("", !0)
				]),
				t.value.narration ? (N(), O("p", sm, L(t.value.narration), 1)) : D("", !0),
				t.value.void_reason ? (N(), O("p", cm, "Void: " + L(t.value.void_reason), 1)) : D("", !0),
				k("div", lm, [k("table", um, [
					k("thead", null, [k("tr", null, [
						o[13] ||= k("th", null, "Account", -1),
						o[14] ||= k("th", null, "Party", -1),
						o[15] ||= k("th", null, "Note", -1),
						a.value ? (N(), O("th", dm, "Cost centre")) : D("", !0),
						t.value.currency ? (N(), O("th", fm, L(t.value.currency), 1)) : D("", !0),
						o[16] ||= k("th", { class: "acc-num" }, "Debit", -1),
						o[17] ||= k("th", { class: "acc-num" }, "Credit", -1)
					])]),
					k("tbody", null, [(N(!0), O(s, null, I(t.value.lines, (e, n) => (N(), O("tr", { key: n }, [
						k("td", null, L(e.account), 1),
						k("td", null, L(e.party), 1),
						k("td", null, L(e.memo), 1),
						a.value ? (N(), O("td", pm, L(e.cost_centre), 1)) : D("", !0),
						t.value.currency ? (N(), O("td", mm, L(R(Y)(e.fc_debit || e.fc_credit)), 1)) : D("", !0),
						k("td", hm, L(R(Y)(e.debit)), 1),
						k("td", gm, L(R(Y)(e.credit)), 1)
					]))), 128))]),
					k("tfoot", null, [k("tr", null, [
						k("td", { colspan: 3 + +!!a.value + +!!t.value.currency }, "Total", 8, _m),
						k("td", vm, L(R(Y)(t.value.amount)), 1),
						k("td", ym, L(R(Y)(t.value.amount)), 1)
					])])
				])]),
				t.value.source_type ? (N(), O("p", bm, " This voucher belongs to another record (a sale, purchase, asset, cheque, payslip or purchase return) and follows it. Change or cancel that record instead. ")) : R(G).can.manage && t.value.status === "posted" ? (N(), O("div", xm, [i.value ? (N(), O("div", Sm, [
					k("label", Cm, [o[18] ||= k("span", null, "Reason for voiding", -1), U(k("input", {
						"onUpdate:modelValue": o[1] ||= (e) => r.value = e,
						type: "text",
						class: "acc-input",
						maxlength: "255"
					}, null, 512), [[V, r.value]])]),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-danger",
						onClick: c
					}, "Void"),
					k("button", {
						type: "button",
						class: "acc-btn",
						onClick: o[2] ||= (e) => i.value = !1
					}, "Keep")
				])) : (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-danger acc-btn-small",
					onClick: o[0] ||= (e) => i.value = !0
				}, " Void this voucher "))])) : D("", !0)
			], 64)) : D("", !0)
		])]));
	}
}, Tm = { class: "acc" }, Em = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Dm = {
	class: "acc-nav",
	"aria-label": "Accounts sections"
}, Om = ["aria-current", "onClick"], km = {
	key: 2,
	class: "acc-muted"
}, Am = {
	__name: "Accounts",
	props: {
		title: {
			type: String,
			default: "Accounts"
		},
		dataUrl: {
			type: String,
			required: !0
		},
		actionUrl: {
			type: String,
			required: !0
		},
		currency: {
			type: String,
			default: "USD"
		},
		organization: {
			type: String,
			default: ""
		}
	},
	setup(e) {
		let { layouts: { AppLayout: t }, ui: { PageHeader: n }, Inertia: { Head: r } } = window.Inventoros, i = e;
		G.dataUrl = i.dataUrl, G.actionUrl = i.actionUrl, G.currency = i.currency, G.organization = i.organization;
		let a = T(() => [
			{
				name: "overview",
				label: "Overview"
			},
			{
				name: "vouchers",
				label: "Vouchers"
			},
			{
				name: "expenses",
				label: "Expenses"
			},
			{
				name: "purchase-returns",
				label: "Purchase returns"
			},
			{
				name: "cheques",
				label: "Cheques"
			},
			{
				name: "reconcile",
				label: "Bank reconciliation"
			},
			{
				name: "assets",
				label: "Assets"
			},
			{
				name: "employees",
				label: "Employees"
			},
			{
				name: "payroll",
				label: "Payroll"
			},
			{
				name: "budgets",
				label: "Budgets and cost centres"
			},
			{
				name: "chart",
				label: "Accounts and banks"
			},
			{
				name: "reports",
				label: "Reports"
			},
			...G.can.manage ? [{
				name: "settings",
				label: "Settings"
			}] : []
		]), o = F("overview"), c = F("");
		function l() {
			let e = window.location.hash.replace(/^#\/?/, "");
			o.value = a.value.some((t) => t.name === e) ? e : "overview";
		}
		function u(e) {
			o.value = e, window.history.replaceState(null, "", `#${e}`);
		}
		function d(e) {
			G.openReport = e, u("reports");
		}
		return M(async () => {
			let e = await Sn();
			e.ok || (c.value = e.error), l(), window.addEventListener("hashchange", l);
		}), at(() => window.removeEventListener("hashchange", l)), (i, l) => (N(), O(s, null, [ue(R(r), { title: e.title }, null, 8, ["title"]), ue(R(t), null, {
			default: hn(() => [k("div", Tm, [
				ue(R(n), {
					title: "Accounts",
					description: "Vouchers, cash and bank, cheques, payroll, budgets, and the books up to the balance sheet."
				}),
				c.value ? (N(), O("p", Em, L(c.value), 1)) : D("", !0),
				R(G).ready ? (N(), O(s, { key: 1 }, [
					k("nav", Dm, [(N(!0), O(s, null, I(a.value, (e) => (N(), O("button", {
						key: e.name,
						type: "button",
						class: j(["acc-tab", { "acc-tab-on": o.value === e.name }]),
						"aria-current": o.value === e.name ? "page" : void 0,
						onClick: (t) => u(e.name)
					}, L(e.label), 11, Om))), 128))]),
					o.value === "overview" ? (N(), E($n, {
						key: 0,
						onReport: d,
						onGo: u
					})) : o.value === "vouchers" ? (N(), E(di, { key: "all" })) : o.value === "expenses" ? (N(), E(di, {
						key: "expense",
						preset: "expense"
					})) : o.value === "purchase-returns" ? (N(), E(ps, { key: 3 })) : o.value === "cheques" ? (N(), E(oc, { key: 4 })) : o.value === "reconcile" ? (N(), E(Rc, { key: 5 })) : o.value === "payroll" ? (N(), E(au, { key: 6 })) : o.value === "budgets" ? (N(), E(Fu, {
						key: 7,
						onReport: d
					})) : o.value === "assets" ? (N(), E(Na, { key: 8 })) : o.value === "employees" ? (N(), E(ko, {
						key: 9,
						onReport: d
					})) : o.value === "chart" ? (N(), E(Hi, {
						key: 10,
						onReport: d
					})) : o.value === "reports" ? (N(), E(Lp, { key: 11 })) : o.value === "settings" ? (N(), E(Xp, { key: 12 })) : D("", !0),
					R(G).openVoucher ? (N(), E(wm, { key: 13 })) : D("", !0)
				], 64)) : c.value ? D("", !0) : (N(), O("p", km, "Loading..."))
			])]),
			_: 1
		})], 64));
	}
};
// plugins/accounts/ui/src/main.js
function jm(e) {
	e.i18n.addMessages("en", { title: "Accounts" }), e.registerPage("Accounts", Am);
}
export { jm as default };
