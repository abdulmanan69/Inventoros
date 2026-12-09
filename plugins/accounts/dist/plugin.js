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
function Tn(e, t = { danger: !0 }) {
	let n = window.Inventoros?.dialogs;
	return n ? n.confirm(e, t) : Promise.resolve(window.confirm(e));
}
function En(e, t = "") {
	let n = window.Inventoros?.dialogs;
	return n ? n.prompt(e, {
		value: t,
		type: "number"
	}) : Promise.resolve(window.prompt(e, t));
}
// plugins/accounts/ui/src/views/Dashboard.vue
var Dn = {
	key: 0,
	class: "acc-message acc-message-bad"
}, On = {
	key: 1,
	class: "acc-muted"
}, kn = { class: "acc-tiles" }, An = { class: "acc-tile" }, jn = { class: "acc-tile" }, Mn = { class: "acc-tile" }, Nn = { class: "acc-tile" }, Pn = { class: "acc-tile" }, Fn = {
	class: "acc-two",
	style: { "margin-top": "16px" }
}, In = { class: "acc-card" }, Ln = { class: "acc-tiles" }, Rn = { class: "acc-tile" }, zn = { class: "acc-tile" }, Bn = { class: "acc-tile" }, Vn = {
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, Hn = { class: "acc-card" }, Un = {
	class: "acc-bars",
	role: "img",
	"aria-label": "Income and expenses for the last six months"
}, Wn = { class: "acc-bar-pair" }, Gn = ["title"], Kn = ["title"], qn = {
	class: "acc-card",
	style: { "margin-top": "16px" }
}, Jn = { class: "acc-head" }, Yn = { class: "acc-table-wrap" }, Xn = { class: "acc-table" }, Zn = { style: { "white-space": "nowrap" } }, Qn = ["onClick"], $n = { class: "acc-num" }, er = { key: 0 }, tr = {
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
			i.value ? (N(), O("p", Dn, L(i.value), 1)) : D("", !0),
			!r.value && !i.value ? (N(), O("p", On, "Loading...")) : D("", !0),
			r.value ? (N(), O(s, { key: 2 }, [
				k("div", kn, [
					k("div", An, [t[4] ||= k("span", null, "Cash in hand", -1), k("strong", { class: j({ "acc-neg": r.value.cash < 0 }) }, L(R(J)(r.value.cash)), 3)]),
					k("div", jn, [t[5] ||= k("span", null, "Bank balance", -1), k("strong", { class: j({ "acc-neg": r.value.bank < 0 }) }, L(R(J)(r.value.bank)), 3)]),
					k("div", Mn, [
						t[6] ||= k("span", null, "Customers owe you", -1),
						k("strong", null, L(R(J)(r.value.receivable)), 1),
						k("small", null, [k("button", {
							type: "button",
							class: "acc-link",
							onClick: t[0] ||= (e) => n("report", { name: "receivables" })
						}, " Who owes ")])
					]),
					k("div", Nn, [
						t[7] ||= k("span", null, "You owe suppliers", -1),
						k("strong", null, L(R(J)(r.value.payable)), 1),
						k("small", null, [k("button", {
							type: "button",
							class: "acc-link",
							onClick: t[1] ||= (e) => n("report", { name: "payables" })
						}, " Who to pay ")])
					]),
					k("div", Pn, [t[8] ||= k("span", null, "Stock value in the books", -1), k("strong", null, L(R(J)(r.value.inventory)), 1)])
				]),
				k("div", Fn, [k("section", In, [
					t[11] ||= k("h2", null, "This month", -1),
					k("div", Ln, [
						k("div", Rn, [t[9] ||= k("span", null, "Income", -1), k("strong", null, L(R(J)(r.value.month.income)), 1)]),
						k("div", zn, [t[10] ||= k("span", null, "Costs and expenses", -1), k("strong", null, L(R(J)(r.value.month.expenses)), 1)]),
						k("div", Bn, [k("span", null, L(r.value.month.profit < 0 ? "Loss" : "Profit"), 1), k("strong", { class: j(r.value.month.profit < 0 ? "acc-neg" : "acc-pos") }, L(R(J)(Math.abs(r.value.month.profit))), 3)])
					]),
					k("p", Vn, [A(" Year so far (from " + L(r.value.year.from) + "): income " + L(R(J)(r.value.year.income)) + ", " + L(r.value.year.profit < 0 ? "loss" : "profit") + " " + L(R(J)(Math.abs(r.value.year.profit))) + ". ", 1), k("button", {
						type: "button",
						class: "acc-link",
						onClick: t[2] ||= (e) => n("report", {
							name: "profit-loss",
							params: c()
						})
					}, " Profit and loss ")])
				]), k("section", Hn, [
					t[12] ||= k("h2", null, "Last six months", -1),
					k("div", Un, [(N(!0), O(s, null, I(r.value.trend, (e) => (N(), O("div", { key: e.month }, [k("div", Wn, [k("i", {
						style: nt({ height: o(e.income) }),
						title: `Income ${R(Y)(e.income) || "0"}`
					}, null, 12, Gn), k("i", {
						style: nt({ height: o(e.expenses) }),
						title: `Expenses ${R(Y)(e.expenses) || "0"}`
					}, null, 12, Kn)]), k("small", null, L(e.month.slice(5)) + "/" + L(e.month.slice(2, 4)), 1)]))), 128))]),
					t[13] ||= k("p", {
						class: "acc-small acc-muted",
						style: { margin: "8px 0 0" }
					}, "Green is income, red is costs and expenses.", -1)
				])]),
				k("section", qn, [k("div", Jn, [t[14] ||= k("h2", null, "Latest vouchers", -1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[3] ||= (e) => n("go", "vouchers")
				}, "All vouchers")]), k("div", Yn, [k("table", Xn, [k("tbody", null, [(N(!0), O(s, null, I(r.value.recent, (e) => (N(), O("tr", { key: e.id }, [
					k("td", Zn, L(e.date), 1),
					k("td", null, [k("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => R(G).openVoucher = e.id
					}, L(e.number), 9, Qn)]),
					k("td", null, L(R(Q)(e.type)), 1),
					k("td", null, L(e.payee || e.narration), 1),
					k("td", $n, L(R(Y)(e.amount)), 1)
				]))), 128)), r.value.recent.length ? D("", !0) : (N(), O("tr", er, [...t[15] ||= [k("td", { class: "acc-muted" }, " Nothing posted yet. Sales and purchases post themselves; use Settings to bring in records made before Accounts was switched on. ", -1)]]))])])])])
			], 64)) : D("", !0)
		]));
	}
}, nr = {
	class: "acc-row",
	style: {
		"flex-wrap": "nowrap",
		gap: "6px"
	}
}, rr = ["value"], ir = {
	class: "acc-picker",
	style: {
		flex: "1",
		"min-width": "0"
	}
}, ar = ["placeholder"], or = {
	key: 0,
	class: "acc-picker-list"
}, sr = ["onMousedown"], cr = {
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
		return (t, n) => (N(), O("div", nr, [e.types.length > 1 ? U((N(), O("select", {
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
		}, L(e.charAt(0).toUpperCase() + e.slice(1)), 9, rr))), 128))], 544)), [[B, i.value]]) : D("", !0), k("div", ir, [U(k("input", {
			"onUpdate:modelValue": n[1] ||= (e) => a.value = e,
			type: "text",
			class: "acc-input",
			placeholder: e.placeholder,
			autocomplete: "off",
			onInput: d,
			onFocus: u,
			onBlur: h
		}, null, 40, ar), [[V, a.value]]), c.value && o.value.length ? (N(), O("ul", or, [(N(!0), O(s, null, I(o.value, (e) => (N(), O("li", { key: e.id }, [k("button", {
			type: "button",
			onMousedown: W((t) => f(e), ["prevent"])
		}, L(e.name), 41, sr)]))), 128))])) : D("", !0)])]));
	}
}, lr = { class: "acc-head" }, ur = { class: "acc-grid" }, dr = { class: "acc-field" }, fr = {
	key: 0,
	class: "acc-field"
}, pr = ["value"], mr = {
	key: 1,
	class: "acc-field"
}, hr = { class: "acc-field" }, gr = { class: "acc-field" }, _r = {
	key: 2,
	class: "acc-field"
}, vr = {
	class: "acc-table-wrap",
	style: { "margin-top": "16px" }
}, yr = { class: "acc-table" }, br = { style: { "min-width": "220px" } }, xr = {
	key: 0,
	style: { "min-width": "160px" }
}, Sr = {
	key: 2,
	class: "acc-num",
	style: { width: "150px" }
}, Cr = ["onUpdate:modelValue", "onChange"], wr = ["value"], Tr = ["onUpdate:modelValue"], Er = { key: 0 }, Dr = ["onUpdate:modelValue"], Or = ["value"], kr = ["onUpdate:modelValue", "onInput"], Ar = ["onUpdate:modelValue", "onInput"], jr = { key: 2 }, Mr = ["onUpdate:modelValue"], Nr = ["onClick"], Pr = ["colspan"], Fr = { class: "acc-num" }, Ir = { class: "acc-num" }, Lr = {
	key: 1,
	class: "acc-num"
}, Rr = {
	key: 0,
	class: "acc-small acc-neg"
}, zr = {
	key: 1,
	class: "acc-small acc-muted"
}, Br = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, Vr = {
	key: 2,
	class: "acc-message acc-message-bad"
}, Hr = {
	class: "acc-row",
	style: { "margin-top": "16px" }
}, Ur = ["disabled"], Wr = {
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
			k("div", lr, [k("h2", null, "New " + L(u.value), 1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small",
				onClick: n[0] ||= (e) => r("cancel")
			}, "Cancel")]),
			k("div", ur, [
				k("label", dr, [n[8] ||= k("span", null, "Date", -1), U(k("input", {
					"onUpdate:modelValue": n[1] ||= (e) => g.date = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, g.date]])]),
				o.value ? D("", !0) : (N(), O("label", fr, [k("span", null, L(l.value ? "Paid from" : "Received in"), 1), U(k("select", {
					"onUpdate:modelValue": n[2] ||= (e) => g.moneyAccountId = e,
					class: "acc-select",
					required: ""
				}, [(N(!0), O(s, null, I(f.value, (e) => (N(), O("option", {
					key: e.id,
					value: e.id
				}, L(R(X)(e)), 9, pr))), 128))], 512), [[B, g.moneyAccountId]])])),
				o.value ? D("", !0) : (N(), O("label", mr, [k("span", null, L(l.value ? "Paid to" : "Received from"), 1), U(k("input", {
					"onUpdate:modelValue": n[3] ||= (e) => g.payee = e,
					type: "text",
					class: "acc-input",
					maxlength: "160"
				}, null, 512), [[V, g.payee]])])),
				k("label", hr, [n[9] ||= k("span", null, "Reference (cheque, bill or slip number)", -1), U(k("input", {
					"onUpdate:modelValue": n[4] ||= (e) => g.reference = e,
					type: "text",
					class: "acc-input",
					maxlength: "120"
				}, null, 512), [[V, g.reference]])]),
				k("label", gr, [k("span", null, "Currency (leave empty for " + L(R(G).currency) + ")", 1), U(k("input", {
					"onUpdate:modelValue": n[5] ||= (e) => g.currency = e,
					type: "text",
					class: "acc-input",
					maxlength: "3",
					placeholder: "USD",
					style: { "text-transform": "uppercase" }
				}, null, 512), [[V, g.currency]])]),
				w.value ? (N(), O("label", _r, [k("span", null, L(R(G).currency) + " for one " + L(w.value), 1), U(k("input", {
					"onUpdate:modelValue": n[6] ||= (e) => g.rate = e,
					type: "number",
					min: "0",
					step: "0.000001",
					class: "acc-input acc-num",
					required: ""
				}, null, 512), [[V, g.rate]])])) : D("", !0)
			]),
			k("div", vr, [k("table", yr, [
				k("thead", null, [k("tr", null, [
					k("th", br, L(e.type === "expense" ? "Expense head" : "Account"), 1),
					n[12] ||= k("th", { style: { "min-width": "220px" } }, "Party", -1),
					n[13] ||= k("th", { style: { "min-width": "160px" } }, "Note", -1),
					h.value.length ? (N(), O("th", xr, "Cost centre")) : D("", !0),
					o.value ? (N(), O(s, { key: 1 }, [n[10] ||= k("th", {
						class: "acc-num",
						style: { width: "130px" }
					}, "Debit", -1), n[11] ||= k("th", {
						class: "acc-num",
						style: { width: "130px" }
					}, "Credit", -1)], 64)) : (N(), O("th", Sr, "Amount")),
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
					}, L(R(X)(e)), 9, wr))), 128))], 40, Cr), [[B, e.account_id]])]),
					k("td", null, [x(e) ? (N(), E(cr, {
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
					}, null, 8, Tr), [[V, e.memo]])]),
					h.value.length ? (N(), O("td", Er, [U(k("select", {
						"onUpdate:modelValue": (t) => e.cost_centre_id = t,
						class: "acc-select",
						"aria-label": "Cost centre"
					}, [n[16] ||= k("option", { value: null }, "None", -1), (N(!0), O(s, null, I(h.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(e.code) + " " + L(e.name), 9, Or))), 128))], 8, Dr), [[B, e.cost_centre_id]])])) : D("", !0),
					o.value ? (N(), O(s, { key: 1 }, [k("td", null, [U(k("input", {
						"onUpdate:modelValue": (t) => e.debit = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Debit",
						onInput: (t) => e.debit && (e.credit = "")
					}, null, 40, kr), [[V, e.debit]])]), k("td", null, [U(k("input", {
						"onUpdate:modelValue": (t) => e.credit = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Credit",
						onInput: (t) => e.credit && (e.debit = "")
					}, null, 40, Ar), [[V, e.credit]])])], 64)) : (N(), O("td", jr, [U(k("input", {
						"onUpdate:modelValue": (t) => e.amount = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Amount"
					}, null, 8, Mr), [[V, e.amount]])])),
					k("td", null, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						"aria-label": "Remove line",
						onClick: (e) => ne(t)
					}, " × ", 8, Nr)])
				]))), 128))]),
				k("tfoot", null, [k("tr", null, [
					k("td", { colspan: h.value.length ? 4 : 3 }, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: te
					}, "Add line")], 8, Pr),
					o.value ? (N(), O(s, { key: 0 }, [k("td", Fr, L(R(Y)(C.value.debit) || "0.00"), 1), k("td", Ir, L(R(Y)(C.value.credit) || "0.00"), 1)], 64)) : (N(), O("td", Lr, L(R(Y)(C.value.debit) || "0.00"), 1)),
					n[17] ||= k("td", null, null, -1)
				])])
			])]),
			o.value && C.value.difference !== 0 ? (N(), O("p", Rr, " Out of balance by " + L(R(Y)(Math.abs(C.value.difference))), 1)) : D("", !0),
			w.value && Number(g.rate) > 0 ? (N(), O("p", zr, " Amounts are in " + L(w.value) + ". In the books: " + L(R(Y)(C.value.debit * Number(g.rate)) || "0.00") + " " + L(R(G).currency) + ". ", 1)) : D("", !0),
			k("label", Br, [n[18] ||= k("span", null, "Narration", -1), U(k("input", {
				"onUpdate:modelValue": n[7] ||= (e) => g.narration = e,
				type: "text",
				class: "acc-input",
				maxlength: "1000"
			}, null, 512), [[V, g.narration]])]),
			_.value ? (N(), O("p", Vr, L(_.value), 1)) : D("", !0),
			k("div", Hr, [k("button", {
				type: "submit",
				class: "acc-btn acc-btn-primary",
				disabled: v.value
			}, L(v.value ? "Saving..." : "Post voucher"), 9, Ur)])
		], 32));
	}
}, Gr = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Kr = ["onClick"], qr = {
	key: 2,
	class: "acc-message acc-message-ok"
}, Jr = { class: "acc-card" }, Yr = { class: "acc-head" }, Xr = {
	key: 0,
	class: "acc-field",
	style: { width: "180px" }
}, Zr = ["value"], Qr = {
	class: "acc-field",
	style: { width: "150px" }
}, $r = {
	class: "acc-field",
	style: { width: "150px" }
}, ei = {
	class: "acc-field",
	style: { width: "130px" }
}, ti = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "160px"
	}
}, ni = {
	key: 0,
	class: "acc-message acc-message-bad"
}, ri = { class: "acc-table-wrap" }, ii = { style: { "white-space": "nowrap" } }, ai = ["onClick"], oi = { class: "acc-num" }, si = { key: 0 }, ci = {
	colspan: "7",
	class: "acc-muted"
}, li = {
	key: 1,
	class: "acc-row acc-noprint",
	style: { "margin-top": "12px" }
}, ui = ["disabled"], di = { class: "acc-muted" }, fi = ["disabled"], pi = {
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
			u.value.length && !o.value ? (N(), O("div", Gr, [(N(!0), O(s, null, I(u.value, (e) => (N(), O("button", {
				key: e,
				type: "button",
				class: j(["acc-btn", { "acc-btn-primary": u.value.length === 1 }]),
				onClick: (t) => {
					o.value = e, c.value = "";
				}
			}, " New " + L(f(e)), 11, Kr))), 128))])) : D("", !0),
			o.value ? (N(), E(Wr, {
				key: 1,
				type: o.value,
				onSaved: h,
				onCancel: d[0] ||= (e) => o.value = ""
			}, null, 8, ["type"])) : D("", !0),
			c.value ? (N(), O("p", qr, L(c.value), 1)) : D("", !0),
			k("section", Jr, [
				k("div", Yr, [k("h2", null, L(e.preset === "expense" ? "Expenses" : "Vouchers"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small acc-noprint",
					onClick: d[1] ||= (e) => R($)(l.value, "vouchers")
				}, " Export CSV ")]),
				k("form", {
					class: "acc-row acc-noprint",
					style: { "margin-bottom": "12px" },
					onSubmit: d[7] ||= W((e) => m(1), ["prevent"])
				}, [
					e.preset ? D("", !0) : (N(), O("label", Xr, [d[11] ||= k("span", null, "Type", -1), U(k("select", {
						"onUpdate:modelValue": d[2] ||= (e) => n.type = e,
						class: "acc-select"
					}, [d[10] ||= k("option", { value: "" }, "All types", -1), (N(!0), O(s, null, I(R(Cn), (e, t) => (N(), O("option", {
						key: t,
						value: t
					}, L(e), 9, Zr))), 128))], 512), [[B, n.type]])])),
					k("label", Qr, [d[12] ||= k("span", null, "From", -1), U(k("input", {
						"onUpdate:modelValue": d[3] ||= (e) => n.from = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, n.from]])]),
					k("label", $r, [d[13] ||= k("span", null, "To", -1), U(k("input", {
						"onUpdate:modelValue": d[4] ||= (e) => n.to = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, n.to]])]),
					k("label", ei, [d[15] ||= k("span", null, "Status", -1), U(k("select", {
						"onUpdate:modelValue": d[5] ||= (e) => n.status = e,
						class: "acc-select"
					}, [...d[14] ||= [
						k("option", { value: "" }, "All", -1),
						k("option", { value: "posted" }, "Posted", -1),
						k("option", { value: "void" }, "Void", -1)
					]], 512), [[B, n.status]])]),
					k("label", ti, [d[16] ||= k("span", null, "Search", -1), U(k("input", {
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
				a.value ? (N(), O("p", ni, L(a.value), 1)) : D("", !0),
				k("div", ri, [k("table", {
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
					k("td", ii, L(e.date), 1),
					k("td", null, [k("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => R(G).openVoucher = e.id
					}, L(e.number), 9, ai)]),
					k("td", null, L(R(Q)(e.type)), 1),
					k("td", null, L(e.payee), 1),
					k("td", null, L(e.narration), 1),
					k("td", oi, L(R(Y)(e.amount)), 1),
					k("td", null, [k("span", { class: j(["acc-badge", { "acc-badge-void": e.status === "void" }]) }, L(e.status === "void" ? "Void" : "Posted"), 3)])
				]))), 128)), r.rows.length ? D("", !0) : (N(), O("tr", si, [k("td", ci, L(i.value ? "Loading..." : "No vouchers match."), 1)]))])], 512)]),
				p.value > 1 ? (N(), O("div", li, [
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						disabled: r.page <= 1,
						onClick: d[8] ||= (e) => m(r.page - 1)
					}, " Previous ", 8, ui),
					k("span", di, "Page " + L(r.page) + " of " + L(p.value) + " (" + L(r.total) + " vouchers)", 1),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						disabled: r.page >= p.value,
						onClick: d[9] ||= (e) => m(r.page + 1)
					}, " Next ", 8, fi)
				])) : D("", !0)
			])
		]));
	}
}, mi = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, hi = { class: "acc-head" }, gi = { class: "acc-grid" }, _i = { class: "acc-field" }, vi = { class: "acc-field" }, yi = { class: "acc-field" }, bi = ["disabled"], xi = ["value"], Si = {
	key: 0,
	class: "acc-field"
}, Ci = ["value"], wi = {
	key: 0,
	class: "acc-grid",
	style: { "margin-top": "12px" }
}, Ti = { class: "acc-field" }, Ei = { class: "acc-field" }, Di = { class: "acc-field" }, Oi = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, ki = {
	key: 1,
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center",
		"margin-top": "12px"
	}
}, Ai = {
	key: 2,
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, ji = {
	key: 3,
	class: "acc-message acc-message-bad"
}, Mi = {
	class: "acc-row",
	style: { "margin-top": "16px" }
}, Ni = {
	key: 2,
	class: "acc-message acc-message-ok"
}, Pi = { class: "acc-card" }, Fi = { class: "acc-head" }, Ii = { class: "acc-table-wrap" }, Li = { class: "acc-group" }, Ri = { colspan: "5" }, zi = ["onClick"], Bi = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, Vi = { class: "acc-muted" }, Hi = { class: "acc-noprint" }, Ui = ["onClick"], Wi = {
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
			if (!await Tn(`Delete account ${u.code} ${u.name}?`)) return;
			let e = await q(`accounts/${u.id}/delete`);
			e.ok ? (G.accounts = e.data.accounts, a.value = null, c.value = "Deleted.") : o.value = e.error;
		}
		let _ = (e) => n("report", {
			name: "ledger",
			params: { account_id: e.id }
		});
		return Sn(), (e, t) => (N(), O("div", null, [
			R(G).can.manage && !a.value ? (N(), O("div", mi, [k("button", {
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
				k("div", hi, [k("h2", null, L(u.id ? "Edit account" : "New account"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[1] ||= (e) => a.value = null
				}, "Cancel")]),
				k("div", gi, [
					k("label", _i, [t[13] ||= k("span", null, "Code", -1), U(k("input", {
						"onUpdate:modelValue": t[2] ||= (e) => u.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "20",
						required: ""
					}, null, 512), [[V, u.code]])]),
					k("label", vi, [t[14] ||= k("span", null, "Name", -1), U(k("input", {
						"onUpdate:modelValue": t[3] ||= (e) => u.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[V, u.name]])]),
					k("label", yi, [t[15] ||= k("span", null, "Type", -1), U(k("select", {
						"onUpdate:modelValue": t[4] ||= (e) => u.type = e,
						class: "acc-select",
						disabled: u.system,
						onChange: t[5] ||= (e) => u.kind = ""
					}, [(N(), O(s, null, I(r, (e) => k("option", {
						key: e.name,
						value: e.name
					}, L(e.label), 9, xi)), 64))], 40, bi), [[B, u.type]])]),
					i[u.type] && !u.system ? (N(), O("label", Si, [t[16] ||= k("span", null, "Used as", -1), U(k("select", {
						"onUpdate:modelValue": t[6] ||= (e) => u.kind = e,
						class: "acc-select"
					}, [(N(!0), O(s, null, I(i[u.type], ([e, t]) => (N(), O("option", {
						key: e,
						value: e
					}, L(t), 9, Ci))), 128))], 512), [[B, u.kind]])])) : D("", !0)
				]),
				u.kind === "bank" ? (N(), O("div", wi, [
					k("label", Ti, [t[17] ||= k("span", null, "Bank name", -1), U(k("input", {
						"onUpdate:modelValue": t[7] ||= (e) => u.bank_name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, u.bank_name]])]),
					k("label", Ei, [t[18] ||= k("span", null, "Account number or IBAN", -1), U(k("input", {
						"onUpdate:modelValue": t[8] ||= (e) => u.account_number = e,
						type: "text",
						class: "acc-input",
						maxlength: "60"
					}, null, 512), [[V, u.account_number]])]),
					k("label", Di, [t[19] ||= k("span", null, "Branch", -1), U(k("input", {
						"onUpdate:modelValue": t[9] ||= (e) => u.branch = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, u.branch]])])
				])) : D("", !0),
				k("label", Oi, [t[20] ||= k("span", null, "Notes", -1), U(k("input", {
					"onUpdate:modelValue": t[10] ||= (e) => u.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, u.notes]])]),
				u.id && !u.system ? (N(), O("label", ki, [U(k("input", {
					"onUpdate:modelValue": t[11] ||= (e) => u.is_active = e,
					type: "checkbox"
				}, null, 512), [[z, u.is_active]]), t[21] ||= k("span", null, "Active (can be used on new vouchers)", -1)])) : D("", !0),
				u.system ? (N(), O("p", Ai, " Automatic postings use this account, so its type cannot change and it cannot be deleted. ")) : D("", !0),
				o.value ? (N(), O("p", ji, L(o.value), 1)) : D("", !0),
				k("div", Mi, [t[22] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Save", -1), u.id && !u.system ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-danger",
					onClick: g
				}, " Delete ")) : D("", !0)])
			], 32)) : D("", !0),
			c.value ? (N(), O("p", Ni, L(c.value), 1)) : D("", !0),
			k("section", Pi, [k("div", Fi, [t[23] ||= k("h2", null, "Chart of accounts", -1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: t[12] ||= (e) => R($)(l.value, "chart-of-accounts")
			}, " Export CSV ")]), k("div", Ii, [k("table", {
				ref_key: "table",
				ref: l,
				class: "acc-table"
			}, [t[24] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Code"),
				k("th", null, "Account"),
				k("th", null, "Details"),
				k("th", { class: "acc-num" }, "Balance"),
				k("th", { class: "acc-noprint" })
			])], -1), k("tbody", null, [(N(!0), O(s, null, I(d.value, (e) => (N(), O(s, { key: e.name }, [k("tr", Li, [k("td", Ri, L(e.label), 1)]), (N(!0), O(s, null, I(e.accounts, (e) => (N(), O("tr", { key: e.id }, [
				k("td", null, L(e.code), 1),
				k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => _(e)
				}, L(e.name), 9, zi), e.is_active ? D("", !0) : (N(), O("span", Bi, "Inactive"))]),
				k("td", Vi, L([
					e.bank_name,
					e.account_number,
					e.branch,
					e.notes
				].filter(Boolean).join(" · ")), 1),
				k("td", { class: j(["acc-num", { "acc-neg": f(e) < 0 }]) }, L(R(Y)(f(e)) || "0.00"), 3),
				k("td", Hi, [R(G).can.manage ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: (t) => p(e)
				}, " Edit ", 8, Ui)) : D("", !0)])
			]))), 128))], 64))), 128))])], 512)])])
		]));
	}
}, Gi = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Ki = { class: "acc-head" }, qi = { class: "acc-grid" }, Ji = { class: "acc-field" }, Yi = { class: "acc-field" }, Xi = { class: "acc-field" }, Zi = ["value"], Qi = { class: "acc-field" }, $i = ["value"], ea = { class: "acc-field" }, ta = { class: "acc-field" }, na = { class: "acc-field" }, ra = { class: "acc-field" }, ia = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, aa = {
	key: 0,
	class: "acc-message acc-message-bad"
}, oa = { class: "acc-head" }, sa = { class: "acc-row" }, ca = {
	class: "acc-field",
	style: { width: "180px" }
}, la = {
	key: 0,
	class: "acc-message acc-message-bad"
}, ua = { class: "acc-head" }, da = { class: "acc-grid" }, fa = { class: "acc-field" }, pa = { class: "acc-field" }, ma = { class: "acc-field" }, ha = ["value"], ga = {
	key: 0,
	class: "acc-message acc-message-bad"
}, _a = {
	key: 4,
	class: "acc-message acc-message-ok"
}, va = {
	key: 5,
	class: "acc-message acc-message-bad"
}, ya = { class: "acc-card" }, ba = { class: "acc-head" }, xa = { class: "acc-table-wrap" }, Sa = {
	key: 0,
	class: "acc-muted acc-small"
}, Ca = { style: { "white-space": "nowrap" } }, wa = { class: "acc-num" }, Ta = { class: "acc-num" }, Ea = { class: "acc-num" }, Da = { class: "acc-num" }, Oa = { class: "acc-noprint" }, ka = ["onClick"], Aa = { key: 0 }, ja = { key: 0 }, Ma = { class: "acc-num" }, Na = { class: "acc-num" }, Pa = { class: "acc-num" }, Fa = {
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
			R(G).can.post && !i.value ? (N(), O("div", Gi, [k("button", {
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
				k("div", Ki, [m[19] ||= k("h2", null, "New asset", -1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[2] ||= (e) => i.value = ""
				}, "Cancel")]),
				k("div", qi, [
					k("label", Ji, [m[20] ||= k("span", null, "Name", -1), U(k("input", {
						"onUpdate:modelValue": m[3] ||= (e) => u.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "160",
						required: ""
					}, null, 512), [[V, u.name]])]),
					k("label", Yi, [m[21] ||= k("span", null, "Tag or serial number", -1), U(k("input", {
						"onUpdate:modelValue": m[4] ||= (e) => u.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, u.code]])]),
					k("label", Xi, [m[22] ||= k("span", null, "Asset account", -1), U(k("select", {
						"onUpdate:modelValue": m[5] ||= (e) => u.account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), O(s, null, I(o.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Zi))), 128))], 512), [[B, u.account_id]])]),
					k("label", Qi, [m[23] ||= k("span", null, "Paid from", -1), U(k("select", {
						"onUpdate:modelValue": m[6] ||= (e) => u.paid_from_account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), O(s, null, I(c.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, $i))), 128))], 512), [[B, u.paid_from_account_id]])]),
					k("label", ea, [m[24] ||= k("span", null, "Bought on", -1), U(k("input", {
						"onUpdate:modelValue": m[7] ||= (e) => u.purchased_on = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, u.purchased_on]])]),
					k("label", ta, [m[25] ||= k("span", null, "Cost", -1), U(k("input", {
						"onUpdate:modelValue": m[8] ||= (e) => u.cost = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, u.cost]])]),
					k("label", na, [m[26] ||= k("span", null, "Resale value at end of life", -1), U(k("input", {
						"onUpdate:modelValue": m[9] ||= (e) => u.salvage = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, u.salvage]])]),
					k("label", ra, [m[27] ||= k("span", null, "Useful life (months)", -1), U(k("input", {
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
				k("label", ia, [m[28] ||= k("span", null, "Notes", -1), U(k("input", {
					"onUpdate:modelValue": m[11] ||= (e) => u.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, u.notes]])]),
				m[29] ||= k("p", {
					class: "acc-small acc-muted",
					style: { margin: "12px 0 0" }
				}, " For an asset you already owned before using Accounts, choose Opening balance equity under \"Paid from\". ", -1),
				n.value ? (N(), O("p", aa, L(n.value), 1)) : D("", !0),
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
				k("div", oa, [m[31] ||= k("h2", null, "Run depreciation", -1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[12] ||= (e) => i.value = ""
				}, "Cancel")]),
				m[34] ||= k("p", {
					class: "acc-muted",
					style: { margin: "0 0 12px" }
				}, " Posts one voucher for every full month each active asset has been owned and not yet depreciated, spread evenly over its useful life. ", -1),
				k("div", sa, [k("label", ca, [m[32] ||= k("span", null, "Up to", -1), U(k("input", {
					"onUpdate:modelValue": m[13] ||= (e) => d.through = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, d.through]])]), m[33] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Post depreciation", -1)]),
				n.value ? (N(), O("p", la, L(n.value), 1)) : D("", !0)
			], 32)) : D("", !0),
			i.value === "dispose" ? (N(), O("form", {
				key: 3,
				class: "acc-card",
				onSubmit: W(y, ["prevent"])
			}, [
				k("div", ua, [k("h2", null, "Dispose of " + L(f.name), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[14] ||= (e) => i.value = ""
				}, "Cancel")]),
				k("div", da, [
					k("label", fa, [m[35] ||= k("span", null, "Date", -1), U(k("input", {
						"onUpdate:modelValue": m[15] ||= (e) => f.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, f.date]])]),
					k("label", pa, [m[36] ||= k("span", null, "Sold for (0 if scrapped)", -1), U(k("input", {
						"onUpdate:modelValue": m[16] ||= (e) => f.amount = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, f.amount]])]),
					k("label", ma, [m[37] ||= k("span", null, "Money received in", -1), U(k("select", {
						"onUpdate:modelValue": m[17] ||= (e) => f.account_id = e,
						class: "acc-select"
					}, [(N(!0), O(s, null, I(l.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, ha))), 128))], 512), [[B, f.account_id]])])
				]),
				n.value ? (N(), O("p", ga, L(n.value), 1)) : D("", !0),
				m[38] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-danger",
					style: { "margin-top": "16px" }
				}, "Dispose of asset", -1)
			], 32)) : D("", !0),
			r.value ? (N(), O("p", _a, L(r.value), 1)) : D("", !0),
			n.value && !i.value ? (N(), O("p", va, L(n.value), 1)) : D("", !0),
			k("section", ya, [k("div", ba, [m[39] ||= k("h2", null, "Asset register", -1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: m[18] ||= (e) => R($)(a.value, "assets")
			}, "Export CSV")]), k("div", xa, [k("table", {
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
					k("td", null, [A(L(e.name) + " ", 1), e.code ? (N(), O("span", Sa, "(" + L(e.code) + ")", 1)) : D("", !0)]),
					k("td", null, L(e.account), 1),
					k("td", Ca, L(e.purchased_on), 1),
					k("td", wa, L(e.life_months) + " mo", 1),
					k("td", Ta, L(R(Y)(e.cost)), 1),
					k("td", Ea, L(R(Y)(e.depreciated)), 1),
					k("td", Da, L(e.status === "active" ? R(Y)(e.book_value) : ""), 1),
					k("td", null, [k("span", { class: j(["acc-badge", { "acc-badge-void": e.status !== "active" }]) }, L(e.status === "active" ? "In use" : `Disposed ${e.disposed_on}`), 3)]),
					k("td", Oa, [R(G).can.post && e.status === "active" ? (N(), O("button", {
						key: 0,
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => v(e)
					}, " Dispose ", 8, ka)) : D("", !0)])
				]))), 128)), t.value.length ? D("", !0) : (N(), O("tr", Aa, [...m[40] ||= [k("td", {
					colspan: "9",
					class: "acc-muted"
				}, "No assets recorded yet.", -1)]]))]),
				t.value.length ? (N(), O("tfoot", ja, [k("tr", null, [
					m[41] ||= k("td", { colspan: "4" }, "In use", -1),
					k("td", Ma, L(R(Y)(p.value.cost)), 1),
					k("td", Na, L(R(Y)(p.value.depreciated)), 1),
					k("td", Pa, L(R(Y)(p.value.book)), 1),
					m[42] ||= k("td", { colspan: "2" }, null, -1)
				])])) : D("", !0)
			], 512)])])
		]));
	}
}, Ia = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, La = { class: "acc-head" }, Ra = { class: "acc-grid" }, za = { class: "acc-field" }, Ba = { class: "acc-field" }, Va = { class: "acc-field" }, Ha = { class: "acc-field" }, Ua = { class: "acc-field" }, Wa = { class: "acc-field" }, Ga = { class: "acc-field" }, Ka = { class: "acc-field" }, qa = { class: "acc-field" }, Ja = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, Ya = {
	key: 0,
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center",
		"margin-top": "12px"
	}
}, Xa = {
	key: 1,
	class: "acc-message acc-message-bad"
}, Za = { class: "acc-head" }, Qa = { class: "acc-grid" }, $a = { class: "acc-field" }, eo = { class: "acc-field" }, to = { class: "acc-field" }, no = { class: "acc-field" }, ro = { class: "acc-field" }, io = ["value"], ao = {
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, oo = {
	key: 0,
	class: "acc-message acc-message-bad"
}, so = { class: "acc-head" }, co = { class: "acc-grid" }, lo = { class: "acc-field" }, uo = { class: "acc-field" }, fo = { class: "acc-field" }, po = ["value"], mo = {
	key: 0,
	class: "acc-message acc-message-bad"
}, ho = {
	key: 4,
	class: "acc-message acc-message-ok"
}, go = {
	key: 5,
	class: "acc-message acc-message-bad"
}, _o = { class: "acc-card" }, vo = { class: "acc-head" }, yo = { class: "acc-table-wrap" }, bo = ["onClick"], xo = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, So = { style: { "white-space": "nowrap" } }, Co = { class: "acc-num" }, wo = { class: "acc-num" }, To = { class: "acc-noprint" }, Eo = {
	key: 0,
	class: "acc-row",
	style: {
		gap: "6px",
		"flex-wrap": "nowrap"
	}
}, Do = ["onClick"], Oo = ["onClick"], ko = ["onClick"], Ao = { key: 0 }, jo = {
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
			R(G).can.post && !o.value ? (N(), O("div", Ia, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: t[0] ||= (e) => g()
			}, "New employee")])) : D("", !0),
			o.value === "form" ? (N(), O("form", {
				key: 1,
				class: "acc-card",
				onSubmit: W(_, ["prevent"])
			}, [
				k("div", La, [k("h2", null, L(d.id ? "Edit employee" : "New employee"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[1] ||= (e) => o.value = ""
				}, "Cancel")]),
				k("div", Ra, [
					k("label", za, [t[24] ||= k("span", null, "Name", -1), U(k("input", {
						"onUpdate:modelValue": t[2] ||= (e) => d.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "160",
						required: ""
					}, null, 512), [[V, d.name]])]),
					k("label", Ba, [t[25] ||= k("span", null, "Employee number", -1), U(k("input", {
						"onUpdate:modelValue": t[3] ||= (e) => d.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, d.code]])]),
					k("label", Va, [t[26] ||= k("span", null, "Job title", -1), U(k("input", {
						"onUpdate:modelValue": t[4] ||= (e) => d.designation = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, d.designation]])]),
					k("label", Ha, [t[27] ||= k("span", null, "Phone", -1), U(k("input", {
						"onUpdate:modelValue": t[5] ||= (e) => d.phone = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, d.phone]])]),
					k("label", Ua, [t[28] ||= k("span", null, "National ID (CNIC)", -1), U(k("input", {
						"onUpdate:modelValue": t[6] ||= (e) => d.national_id = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, d.national_id]])]),
					k("label", Wa, [t[29] ||= k("span", null, "Joined on", -1), U(k("input", {
						"onUpdate:modelValue": t[7] ||= (e) => d.joined_on = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, d.joined_on]])]),
					k("label", Ga, [t[30] ||= k("span", null, "Monthly salary", -1), U(k("input", {
						"onUpdate:modelValue": t[8] ||= (e) => d.salary = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, d.salary]])]),
					k("label", Ka, [t[31] ||= k("span", null, "Monthly allowances", -1), U(k("input", {
						"onUpdate:modelValue": t[9] ||= (e) => d.allowance = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, d.allowance]])]),
					k("label", qa, [t[32] ||= k("span", null, "Monthly income tax to hold back", -1), U(k("input", {
						"onUpdate:modelValue": t[10] ||= (e) => d.tax = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, d.tax]])])
				]),
				k("label", Ja, [t[33] ||= k("span", null, "Notes", -1), U(k("input", {
					"onUpdate:modelValue": t[11] ||= (e) => d.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, d.notes]])]),
				d.id ? (N(), O("label", Ya, [U(k("input", {
					"onUpdate:modelValue": t[12] ||= (e) => d.is_active = e,
					type: "checkbox"
				}, null, 512), [[z, d.is_active]]), t[34] ||= k("span", null, "Still working here", -1)])) : D("", !0),
				i.value ? (N(), O("p", Xa, L(i.value), 1)) : D("", !0),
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
				k("div", Za, [k("h2", null, "Pay salary: " + L(f.name), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[13] ||= (e) => o.value = ""
				}, "Cancel")]),
				k("div", Qa, [
					k("label", $a, [t[36] ||= k("span", null, "Salary month", -1), U(k("input", {
						"onUpdate:modelValue": t[14] ||= (e) => f.month = e,
						type: "month",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, f.month]])]),
					k("label", eo, [t[37] ||= k("span", null, "Paid on", -1), U(k("input", {
						"onUpdate:modelValue": t[15] ||= (e) => f.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, f.date]])]),
					k("label", to, [t[38] ||= k("span", null, "Salary", -1), U(k("input", {
						"onUpdate:modelValue": t[16] ||= (e) => f.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, f.amount]])]),
					k("label", no, [k("span", null, "Advance to recover (owes " + L(R(Y)(f.advance) || "0.00") + ")", 1), U(k("input", {
						"onUpdate:modelValue": t[17] ||= (e) => f.deduct_advance = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, f.deduct_advance]])]),
					k("label", ro, [t[39] ||= k("span", null, "Paid from", -1), U(k("select", {
						"onUpdate:modelValue": t[18] ||= (e) => f.account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), O(s, null, I(l.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, io))), 128))], 512), [[B, f.account_id]])])
				]),
				k("p", ao, " Paid out: " + L(R(Y)(Math.max(0, Number(f.amount || 0) - Number(f.deduct_advance || 0))) || "0.00"), 1),
				i.value ? (N(), O("p", oo, L(i.value), 1)) : D("", !0),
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
				k("div", so, [k("h2", null, "Advance to " + L(p.name), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[19] ||= (e) => o.value = ""
				}, "Cancel")]),
				k("div", co, [
					k("label", lo, [t[41] ||= k("span", null, "Date", -1), U(k("input", {
						"onUpdate:modelValue": t[20] ||= (e) => p.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, p.date]])]),
					k("label", uo, [t[42] ||= k("span", null, "Amount", -1), U(k("input", {
						"onUpdate:modelValue": t[21] ||= (e) => p.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, p.amount]])]),
					k("label", fo, [t[43] ||= k("span", null, "Paid from", -1), U(k("select", {
						"onUpdate:modelValue": t[22] ||= (e) => p.account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), O(s, null, I(l.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, po))), 128))], 512), [[B, p.account_id]])])
				]),
				i.value ? (N(), O("p", mo, L(i.value), 1)) : D("", !0),
				t[44] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Post advance", -1)
			], 32)) : D("", !0),
			a.value ? (N(), O("p", ho, L(a.value), 1)) : D("", !0),
			i.value && !o.value ? (N(), O("p", go, L(i.value), 1)) : D("", !0),
			k("section", _o, [k("div", vo, [t[45] ||= k("h2", null, "Employees", -1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: t[23] ||= (e) => R($)(c.value, "employees")
			}, "Export CSV")]), k("div", yo, [k("table", {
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
				}, L(e.name), 9, bo), e.is_active ? D("", !0) : (N(), O("span", xo, "Left"))]),
				k("td", null, L(e.designation), 1),
				k("td", null, L(e.phone), 1),
				k("td", So, L(e.joined_on), 1),
				k("td", Co, L(R(Y)(e.salary)), 1),
				k("td", wo, L(R(Y)(e.advance)), 1),
				k("td", To, [R(G).can.post ? (N(), O("div", Eo, [
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => v(e)
					}, "Pay salary", 8, Do),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => b(e)
					}, "Advance", 8, Oo),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => g(e)
					}, "Edit", 8, ko)
				])) : D("", !0)])
			]))), 128)), r.value.length ? D("", !0) : (N(), O("tr", Ao, [...t[46] ||= [k("td", {
				colspan: "7",
				class: "acc-muted"
			}, "No employees recorded yet.", -1)]]))])], 512)])])
		]));
	}
}, Mo = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, No = {
	key: 1,
	class: "acc-message acc-message-bad"
}, Po = { class: "acc-head" }, Fo = { class: "acc-grid" }, Io = { class: "acc-field" }, Lo = { class: "acc-field" }, Ro = { class: "acc-field" }, zo = {
	class: "acc-field acc-picker",
	style: { "margin-top": "16px" }
}, Bo = {
	key: 0,
	class: "acc-picker-list"
}, Vo = ["onClick"], Ho = { class: "acc-muted" }, Uo = {
	class: "acc-table-wrap",
	style: { "margin-top": "12px" }
}, Wo = { class: "acc-table" }, Go = { class: "acc-muted" }, Ko = { class: "acc-num" }, qo = ["onUpdate:modelValue"], Jo = ["onUpdate:modelValue"], Yo = { class: "acc-num" }, Xo = ["onClick"], Zo = { key: 0 }, Qo = { key: 0 }, $o = { class: "acc-num" }, es = {
	key: 0,
	class: "acc-message acc-message-bad"
}, ts = ["disabled"], ns = {
	key: 3,
	class: "acc-message acc-message-ok"
}, rs = {
	key: 4,
	class: "acc-message acc-message-bad"
}, is = { class: "acc-card" }, as = { class: "acc-head" }, os = { class: "acc-table-wrap" }, ss = { style: { "white-space": "nowrap" } }, cs = ["onClick"], ls = { class: "acc-muted" }, us = {
	key: 0,
	class: "acc-muted acc-small"
}, ds = { class: "acc-num" }, fs = { class: "acc-noprint" }, ps = ["onClick"], ms = { key: 0 }, hs = {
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
			if (!await Tn(`Cancel ${e.number}? The stock goes back in and the voucher is voided.`)) return;
			let i = await q(`purchase-returns/${e.id}/void`);
			i.ok ? (t.value = i.data.returns, r.value = `${e.number} cancelled.`) : n.value = i.error;
		}
		return M(p), (e, u) => (N(), O("div", null, [
			d.value && !i.value ? (N(), O("div", Mo, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: m
			}, "New purchase return")])) : D("", !0),
			R(G).can.post && !R(G).can.stock ? (N(), O("p", No, " A purchase return takes stock out, so it also needs the \"manage stock\" permission. ")) : D("", !0),
			i.value ? (N(), O("form", {
				key: 2,
				class: "acc-card",
				onSubmit: W(_, ["prevent"])
			}, [
				k("div", Po, [u[7] ||= k("h2", null, "New purchase return", -1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: u[0] ||= (e) => i.value = !1
				}, "Cancel")]),
				k("div", Fo, [
					k("label", Io, [u[8] ||= k("span", null, "Supplier", -1), ue(cr, {
						modelValue: c.supplier,
						"onUpdate:modelValue": u[1] ||= (e) => c.supplier = e,
						types: ["supplier"],
						placeholder: "Search suppliers"
					}, null, 8, ["modelValue"])]),
					k("label", Lo, [u[9] ||= k("span", null, "Date", -1), U(k("input", {
						"onUpdate:modelValue": u[2] ||= (e) => c.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, c.date]])]),
					k("label", Ro, [u[10] ||= k("span", null, "Reason or note", -1), U(k("input", {
						"onUpdate:modelValue": u[3] ||= (e) => c.notes = e,
						type: "text",
						class: "acc-input",
						maxlength: "255"
					}, null, 512), [[V, c.notes]])])
				]),
				k("div", zo, [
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
					l.open && l.options.length ? (N(), O("ul", Bo, [(N(!0), O(s, null, I(l.options, (e) => (N(), O("li", { key: `${e.product_id}-${e.variant_id}` }, [k("button", {
						type: "button",
						onClick: (t) => g(e)
					}, [A(L(e.name) + " ", 1), k("span", Ho, L(e.sku) + " · in stock " + L(e.stock), 1)], 8, Vo)]))), 128))])) : D("", !0)
				]),
				k("div", Uo, [k("table", Wo, [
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
						k("td", null, [A(L(e.name) + " ", 1), k("span", Go, L(e.sku), 1)]),
						k("td", Ko, L(e.stock), 1),
						k("td", null, [U(k("input", {
							"onUpdate:modelValue": (t) => e.quantity = t,
							type: "number",
							min: "1",
							step: "1",
							class: "acc-input acc-num",
							"aria-label": "Quantity"
						}, null, 8, qo), [[V, e.quantity]])]),
						k("td", null, [U(k("input", {
							"onUpdate:modelValue": (t) => e.unit_cost = t,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num",
							"aria-label": "Unit cost"
						}, null, 8, Jo), [[V, e.unit_cost]])]),
						k("td", Yo, L(R(Y)(Number(e.quantity || 0) * Number(e.unit_cost || 0))), 1),
						k("td", null, [k("button", {
							type: "button",
							class: "acc-btn acc-btn-small",
							"aria-label": "Remove item",
							onClick: (e) => c.items.splice(t, 1)
						}, " × ", 8, Xo)])
					]))), 128)), c.items.length ? D("", !0) : (N(), O("tr", Zo, [...u[12] ||= [k("td", {
						colspan: "6",
						class: "acc-muted"
					}, "No items yet.", -1)]]))]),
					c.items.length ? (N(), O("tfoot", Qo, [k("tr", null, [
						u[13] ||= k("td", { colspan: "4" }, "Total", -1),
						k("td", $o, L(R(Y)(f.value)), 1),
						u[14] ||= k("td", null, null, -1)
					])])) : D("", !0)
				])]),
				n.value ? (N(), O("p", es, L(n.value), 1)) : D("", !0),
				k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" },
					disabled: a.value
				}, L(a.value ? "Saving..." : "Post purchase return"), 9, ts)
			], 32)) : D("", !0),
			r.value ? (N(), O("p", ns, L(r.value), 1)) : D("", !0),
			n.value && !i.value ? (N(), O("p", rs, L(n.value), 1)) : D("", !0),
			k("section", is, [k("div", as, [u[16] ||= k("h2", null, "Purchase returns", -1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: u[6] ||= (e) => R($)(o.value, "purchase-returns")
			}, "Export CSV")]), k("div", os, [k("table", {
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
				k("td", ss, L(e.date), 1),
				k("td", null, [e.voucher_id ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => R(G).openVoucher = e.voucher_id
				}, L(e.number), 9, cs)) : (N(), O(s, { key: 1 }, [A(L(e.number), 1)], 64))]),
				k("td", null, L(e.supplier), 1),
				k("td", null, [(N(!0), O(s, null, I(e.items, (e, t) => (N(), O("div", { key: t }, [A(L(e.quantity) + " x " + L(e.name) + " ", 1), k("span", ls, L(e.sku), 1)]))), 128)), e.notes ? (N(), O("div", us, L(e.notes), 1)) : D("", !0)]),
				k("td", ds, L(R(Y)(e.total)), 1),
				k("td", null, [k("span", { class: j(["acc-badge", { "acc-badge-void": e.status === "void" }]) }, L(e.status === "void" ? "Cancelled" : "Posted"), 3)]),
				k("td", fs, [R(G).can.manage && R(G).can.stock && e.status === "posted" ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-small acc-btn-danger",
					onClick: (t) => v(e)
				}, " Cancel ", 8, ps)) : D("", !0)])
			]))), 128)), t.value.length ? D("", !0) : (N(), O("tr", ms, [...u[17] ||= [k("td", {
				colspan: "7",
				class: "acc-muted"
			}, "No purchase returns yet.", -1)]]))])], 512)])])
		]));
	}
}, gs = { class: "acc-tiles" }, _s = { class: "acc-tile" }, vs = { class: "acc-tile" }, ys = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { margin: "16px 0" }
}, bs = { class: "acc-head" }, xs = { class: "acc-grid" }, Ss = { class: "acc-field" }, Cs = { class: "acc-field" }, ws = { value: null }, Ts = ["value"], Es = {
	key: 0,
	class: "acc-field"
}, Ds = { class: "acc-field" }, Os = {
	key: 1,
	class: "acc-field"
}, ks = {
	key: 2,
	class: "acc-field"
}, As = ["value"], js = { class: "acc-field" }, Ms = { class: "acc-field" }, Ns = { class: "acc-field" }, Ps = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, Fs = {
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, Is = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Ls = { class: "acc-head" }, Rs = { style: { margin: "0 0 12px" } }, zs = { class: "acc-grid" }, Bs = { class: "acc-field" }, Vs = {
	key: 0,
	class: "acc-field"
}, Hs = ["value"], Us = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Ws = {
	type: "submit",
	class: "acc-btn acc-btn-primary",
	style: { "margin-top": "16px" }
}, Gs = {
	key: 3,
	class: "acc-message acc-message-ok"
}, Ks = {
	key: 4,
	class: "acc-message acc-message-bad"
}, qs = { class: "acc-card acc-print" }, Js = { class: "acc-head" }, Ys = { class: "acc-row acc-noprint" }, Xs = ["value"], Zs = { class: "acc-table-wrap" }, Qs = { style: { "white-space": "nowrap" } }, $s = ["onClick"], ec = { class: "acc-num" }, tc = {
	key: 0,
	class: "acc-badge"
}, nc = { class: "acc-noprint" }, rc = {
	key: 0,
	class: "acc-row",
	style: {
		gap: "6px",
		"flex-wrap": "nowrap"
	}
}, ic = ["onClick"], ac = ["onClick"], oc = ["onClick"], sc = { key: 0 }, cc = {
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
			if (!await Tn(`Cancel cheque ${e.cheque_no}? Its voucher will be voided.`)) return;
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
			k("div", gs, [k("div", _s, [p[18] ||= k("span", null, "Cheques in hand (not yet cleared)", -1), k("strong", null, L(R(J)(t.value.pending_received)), 1)]), k("div", vs, [p[19] ||= k("span", null, "Cheques issued (not yet cleared)", -1), k("strong", null, L(R(J)(t.value.pending_issued)), 1)])]),
			R(G).can.post && !a.value ? (N(), O("div", ys, [k("button", {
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
				k("div", bs, [k("h2", null, L(u.direction === "received" ? "Cheque received" : "Cheque issued"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: p[2] ||= (e) => a.value = ""
				}, "Cancel")]),
				k("div", xs, [
					k("div", Ss, [k("span", null, L(u.direction === "received" ? "Received from" : "Given to"), 1), ue(cr, {
						modelValue: u.party,
						"onUpdate:modelValue": p[3] ||= (e) => u.party = e,
						types: u.direction === "received" ? ["customer", "supplier"] : ["supplier", "customer"]
					}, null, 8, ["modelValue", "types"])]),
					k("label", Cs, [p[20] ||= k("span", null, "Or another account (loan, capital, expense...)", -1), U(k("select", {
						"onUpdate:modelValue": p[4] ||= (e) => u.account_id = e,
						class: "acc-select"
					}, [k("option", ws, L(u.direction === "received" ? "Customer balance (receivable)" : "Supplier balance (payable)"), 1), (N(!0), O(s, null, I(l.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Ts))), 128))], 512), [[B, u.account_id]])]),
					u.party ? D("", !0) : (N(), O("label", Es, [p[21] ||= k("span", null, "Name on the cheque", -1), U(k("input", {
						"onUpdate:modelValue": p[5] ||= (e) => u.party_name = e,
						type: "text",
						class: "acc-input",
						maxlength: "160"
					}, null, 512), [[V, u.party_name]])])),
					k("label", Ds, [p[22] ||= k("span", null, "Cheque number", -1), U(k("input", {
						"onUpdate:modelValue": p[6] ||= (e) => u.cheque_no = e,
						type: "text",
						class: "acc-input",
						maxlength: "60",
						required: ""
					}, null, 512), [[V, u.cheque_no]])]),
					u.direction === "received" ? (N(), O("label", Os, [p[23] ||= k("span", null, "Their bank", -1), U(k("input", {
						"onUpdate:modelValue": p[7] ||= (e) => u.bank_name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, u.bank_name]])])) : (N(), O("label", ks, [p[24] ||= k("span", null, "Drawn on our bank account", -1), U(k("select", {
						"onUpdate:modelValue": p[8] ||= (e) => u.bank_account_id = e,
						class: "acc-select",
						required: ""
					}, [(N(!0), O(s, null, I(c.value, (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, As))), 128))], 512), [[B, u.bank_account_id]])])),
					k("label", js, [p[25] ||= k("span", null, "Date written on the cheque", -1), U(k("input", {
						"onUpdate:modelValue": p[9] ||= (e) => u.cheque_date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, u.cheque_date]])]),
					k("label", Ms, [k("span", null, L(u.direction === "received" ? "Received on" : "Given on"), 1), U(k("input", {
						"onUpdate:modelValue": p[10] ||= (e) => u.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, u.date]])]),
					k("label", Ns, [p[26] ||= k("span", null, "Amount", -1), U(k("input", {
						"onUpdate:modelValue": p[11] ||= (e) => u.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, u.amount]])])
				]),
				k("label", Ps, [p[27] ||= k("span", null, "Notes", -1), U(k("input", {
					"onUpdate:modelValue": p[12] ||= (e) => u.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, u.notes]])]),
				k("p", Fs, L(u.direction === "received" ? "The customer balance goes down now. The bank balance goes up when the cheque clears." : "The supplier balance goes down now. The bank balance goes down when the cheque clears."), 1),
				r.value ? (N(), O("p", Is, L(r.value), 1)) : D("", !0),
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
				k("div", Ls, [k("h2", null, L(d.action === "clear" ? "Cheque cleared" : "Cheque returned unpaid"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: p[13] ||= (e) => a.value = ""
				}, "Cancel")]),
				k("p", Rs, L(d.label), 1),
				k("div", zs, [k("label", Bs, [k("span", null, L(d.action === "clear" ? "Cleared on" : "Returned on"), 1), U(k("input", {
					"onUpdate:modelValue": p[14] ||= (e) => d.date = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, d.date]])]), d.action === "clear" && d.received ? (N(), O("label", Vs, [p[29] ||= k("span", null, "Paid into", -1), U(k("select", {
					"onUpdate:modelValue": p[15] ||= (e) => d.bank_account_id = e,
					class: "acc-select",
					required: ""
				}, [(N(!0), O(s, null, I(c.value, (e) => (N(), O("option", {
					key: e.id,
					value: e.id
				}, L(R(X)(e)), 9, Hs))), 128))], 512), [[B, d.bank_account_id]])])) : D("", !0)]),
				r.value ? (N(), O("p", Us, L(r.value), 1)) : D("", !0),
				k("button", Ws, L(d.action === "clear" ? "Post clearing" : "Post return"), 1)
			], 32)) : D("", !0),
			i.value ? (N(), O("p", Gs, L(i.value), 1)) : D("", !0),
			r.value && !a.value ? (N(), O("p", Ks, L(r.value), 1)) : D("", !0),
			k("section", qs, [k("div", Js, [p[31] ||= k("h2", null, "Cheques", -1), k("div", Ys, [U(k("select", {
				"onUpdate:modelValue": p[16] ||= (e) => n.value = e,
				class: "acc-select",
				"aria-label": "Status",
				style: { width: "170px" }
			}, [p[30] ||= k("option", { value: "" }, "All", -1), (N(), O(s, null, I(y, (e, t) => k("option", {
				key: t,
				value: t
			}, L(e), 9, Xs)), 64))], 512), [[B, n.value]]), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small",
				onClick: p[17] ||= (e) => R($)(o.value, "cheques")
			}, "Export CSV")])]), k("div", Zs, [k("table", {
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
				k("td", Qs, L(e.cheque_date), 1),
				k("td", null, [e.voucher_id ? (N(), O("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => R(G).openVoucher = e.voucher_id
				}, L(e.cheque_no), 9, $s)) : (N(), O(s, { key: 1 }, [A(L(e.cheque_no), 1)], 64))]),
				k("td", null, L(e.direction === "received" ? "Received" : "Issued"), 1),
				k("td", null, L(e.party_name || e.account), 1),
				k("td", null, L(e.direction === "received" && e.bank_name || e.bank_account), 1),
				k("td", ec, L(R(Y)(e.amount)), 1),
				k("td", null, [
					k("span", { class: j(["acc-badge", { "acc-badge-void": ["bounced", "cancelled"].includes(e.status) }]) }, L(y[e.status]), 3),
					e.due ? (N(), O("span", tc, "Due")) : D("", !0),
					e.settled_on ? (N(), O(s, { key: 1 }, [A(L(e.settled_on), 1)], 64)) : D("", !0)
				]),
				k("td", nc, [e.status === "pending" && R(G).can.post ? (N(), O("div", rc, [
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => g(e, "clear")
					}, "Cleared", 8, ic),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => g(e, "bounce")
					}, "Returned", 8, ac),
					R(G).can.manage ? (N(), O("button", {
						key: 0,
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => v(e)
					}, "Cancel", 8, oc)) : D("", !0)
				])) : D("", !0)])
			]))), 128)), f.value.length ? D("", !0) : (N(), O("tr", sc, [...p[32] ||= [k("td", {
				colspan: "8",
				class: "acc-muted"
			}, "No cheques here.", -1)]]))])], 512)])])
		]));
	}
}, lc = { class: "acc-row" }, uc = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "220px"
	}
}, dc = ["value"], fc = {
	class: "acc-field",
	style: { width: "160px" }
}, pc = {
	class: "acc-field",
	style: { width: "190px" }
}, mc = { style: {
	display: "flex",
	gap: "8px",
	"align-items": "center"
} }, hc = ["disabled"], gc = {
	key: 0,
	class: "acc-message acc-message-bad"
}, _c = {
	key: 1,
	class: "acc-message acc-message-ok"
}, vc = { class: "acc-tiles" }, yc = { class: "acc-tile" }, bc = { class: "acc-tile" }, xc = { class: "acc-tile" }, Sc = { class: "acc-tile" }, Cc = {
	key: 0,
	class: "acc-tile"
}, wc = {
	class: "acc-card acc-print",
	style: { "margin-top": "16px" }
}, Tc = { class: "acc-head" }, Ec = { class: "acc-muted acc-small" }, Dc = { class: "acc-row acc-noprint" }, Oc = {
	key: 0,
	class: "acc-small acc-muted"
}, kc = { class: "acc-table-wrap" }, Ac = {
	class: "acc-noprint",
	style: { width: "36px" }
}, jc = ["checked"], Mc = { class: "acc-noprint" }, Nc = ["value", "aria-label"], Pc = { style: { "white-space": "nowrap" } }, Fc = ["onClick"], Ic = { class: "acc-num" }, Lc = { class: "acc-num" }, Rc = { style: { "white-space": "nowrap" } }, zc = { key: 0 }, Bc = {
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
			k("div", lc, [
				k("label", uc, [f[8] ||= k("span", null, "Bank account", -1), U(k("select", {
					"onUpdate:modelValue": f[0] ||= (e) => n.account_id = e,
					class: "acc-select"
				}, [(N(!0), O(s, null, I(t.value, (e) => (N(), O("option", {
					key: e.id,
					value: e.id
				}, L(R(X)(e)), 9, dc))), 128))], 512), [[B, n.account_id]])]),
				k("label", fc, [f[9] ||= k("span", null, "Statement date", -1), U(k("input", {
					"onUpdate:modelValue": f[1] ||= (e) => n.to = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, n.to]])]),
				k("label", pc, [f[10] ||= k("span", null, "Closing balance on statement", -1), U(k("input", {
					"onUpdate:modelValue": f[2] ||= (e) => n.statement = e,
					type: "number",
					step: "0.01",
					class: "acc-input acc-num"
				}, null, 512), [[V, n.statement]])]),
				k("label", mc, [U(k("input", {
					"onUpdate:modelValue": f[3] ||= (e) => n.all = e,
					type: "checkbox"
				}, null, 512), [[z, n.all]]), f[11] ||= k("span", null, "Show cleared entries of this month too", -1)]),
				k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					disabled: c.value
				}, L(c.value ? "Working..." : "Show"), 9, hc)
			]),
			a.value ? (N(), O("p", gc, L(a.value), 1)) : D("", !0),
			o.value ? (N(), O("p", _c, L(o.value), 1)) : D("", !0)
		], 32), r.value ? (N(), O(s, { key: 0 }, [k("div", vc, [
			k("div", yc, [f[12] ||= k("span", null, "Balance in the books", -1), k("strong", null, L(R(J)(r.value.book_balance)), 1)]),
			k("div", bc, [f[13] ||= k("span", null, "Deposits not yet at the bank", -1), k("strong", null, L(R(J)(r.value.uncleared_deposits)), 1)]),
			k("div", xc, [f[14] ||= k("span", null, "Payments not yet at the bank", -1), k("strong", null, L(R(J)(r.value.uncleared_payments)), 1)]),
			k("div", Sc, [f[15] ||= k("span", null, "Statement should show", -1), k("strong", null, L(R(J)(r.value.cleared_balance)), 1)]),
			p.value === null ? D("", !0) : (N(), O("div", Cc, [
				f[16] ||= k("span", null, "Difference from the statement", -1),
				k("strong", { class: j(p.value === 0 ? "acc-pos" : "acc-neg") }, L(R(J)(p.value)), 3),
				k("small", null, L(p.value === 0 ? "Reconciled." : "Tick more entries, or add what is missing (bank charges, profit, direct deposits)."), 1)
			]))
		]), k("section", wc, [k("div", Tc, [k("div", null, [k("h2", null, L(n.all ? "Entries" : "Entries not yet on the statement"), 1), k("div", Ec, L(R(G).organization) + " · " + L(r.value.account.code) + " " + L(r.value.account.name) + " · up to " + L(r.value.to), 1)]), k("div", Dc, [
			i.value.length ? (N(), O("span", Oc, L(i.value.length) + " ticked · " + L(R(Y)(m.value) || "0.00"), 1)) : D("", !0),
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
		])]), k("div", kc, [k("table", {
			ref_key: "table",
			ref: l,
			class: "acc-table"
		}, [k("thead", null, [k("tr", null, [
			k("th", Ac, [k("input", {
				type: "checkbox",
				"aria-label": "Tick all",
				checked: r.value.lines.length > 0 && i.value.length === r.value.lines.length,
				onChange: h
			}, null, 40, jc)]),
			f[17] ||= k("th", null, "Date", -1),
			f[18] ||= k("th", null, "Voucher", -1),
			f[19] ||= k("th", null, "Details", -1),
			f[20] ||= k("th", null, "Reference", -1),
			f[21] ||= k("th", { class: "acc-num" }, "Deposit", -1),
			f[22] ||= k("th", { class: "acc-num" }, "Payment", -1),
			f[23] ||= k("th", null, "Cleared on", -1)
		])]), k("tbody", null, [(N(!0), O(s, null, I(r.value.lines, (e) => (N(), O("tr", { key: e.id }, [
			k("td", Mc, [U(k("input", {
				"onUpdate:modelValue": f[7] ||= (e) => i.value = e,
				type: "checkbox",
				value: e.id,
				"aria-label": `Tick ${e.number}`
			}, null, 8, Nc), [[z, i.value]])]),
			k("td", Pc, L(e.date), 1),
			k("td", null, [k("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => R(G).openVoucher = e.voucher_id
			}, L(e.number), 9, Fc)]),
			k("td", null, L(e.details), 1),
			k("td", null, L(e.reference), 1),
			k("td", Ic, L(R(Y)(e.debit)), 1),
			k("td", Lc, L(R(Y)(e.credit)), 1),
			k("td", Rc, L(e.cleared_on), 1)
		]))), 128)), r.value.lines.length ? D("", !0) : (N(), O("tr", zc, [...f[24] ||= [k("td", {
			colspan: "8",
			class: "acc-muted"
		}, "Nothing outstanding. Every entry up to this date is cleared.", -1)]]))])], 512)])])], 64)) : D("", !0)]));
	}
}, Vc = {
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Hc = {
	key: 0,
	class: "acc-message acc-message-ok acc-noprint"
}, Uc = {
	key: 1,
	class: "acc-message acc-message-bad acc-noprint"
}, Wc = {
	key: 2,
	class: "acc-card"
}, Gc = { class: "acc-head" }, Kc = { class: "acc-row" }, qc = { class: "acc-table-wrap" }, Jc = { class: "acc-table" }, Yc = [
	"onUpdate:modelValue",
	"aria-label",
	"disabled"
], Xc = ["value"], Zc = [
	"onUpdate:modelValue",
	"aria-label",
	"disabled"
], Qc = { key: 0 }, $c = ["disabled"], el = { class: "acc-head" }, tl = { class: "acc-grid" }, nl = { class: "acc-field" }, rl = { class: "acc-field" }, il = { class: "acc-field" }, al = { class: "acc-field" }, ol = { class: "acc-field" }, sl = { class: "acc-field" }, cl = { class: "acc-field" }, ll = { class: "acc-field" }, ul = { class: "acc-field" }, dl = ["value"], fl = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, pl = { style: { margin: "12px 0 0" } }, ml = {
	key: 0,
	class: "acc-message acc-message-bad"
}, hl = {
	key: 1,
	class: "acc-card acc-print"
}, gl = { class: "acc-head" }, _l = { class: "acc-muted acc-small" }, vl = { class: "acc-row acc-noprint" }, yl = { class: "acc-grid" }, bl = { key: 0 }, xl = { key: 1 }, Sl = { key: 2 }, Cl = {
	class: "acc-two",
	style: { "margin-top": "16px" }
}, wl = { class: "acc-table-wrap" }, Tl = { class: "acc-table" }, El = { class: "acc-num" }, Dl = { class: "acc-num" }, Ol = { class: "acc-num" }, kl = { class: "acc-total" }, Al = { class: "acc-num" }, jl = { class: "acc-table-wrap" }, Ml = { class: "acc-table" }, Nl = { class: "acc-num" }, Pl = { class: "acc-num" }, Fl = { class: "acc-num" }, Il = { class: "acc-num" }, Ll = { class: "acc-total" }, Rl = { class: "acc-num" }, zl = { style: {
	margin: "16px 0 0",
	"font-size": "1.1em"
} }, Bl = {
	key: 0,
	class: "acc-muted",
	style: { margin: "8px 0 0" }
}, Vl = { class: "acc-head" }, Hl = { class: "acc-muted acc-small" }, Ul = { class: "acc-row acc-noprint" }, Wl = { class: "acc-table-wrap" }, Gl = { class: "acc-num" }, Kl = { class: "acc-num" }, ql = { class: "acc-num" }, Jl = { class: "acc-num" }, Yl = { class: "acc-num" }, Xl = { class: "acc-num" }, Zl = ["onClick"], Ql = { class: "acc-num" }, $l = { class: "acc-num" }, eu = { class: "acc-num acc-muted" }, tu = { class: "acc-noprint" }, nu = {
	class: "acc-row",
	style: {
		gap: "6px",
		"flex-wrap": "nowrap"
	}
}, ru = ["onClick"], iu = ["onClick"], au = ["onClick"], ou = { key: 0 }, su = {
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
			if (!await Tn(`Cancel the ${p.value} payslip of ${e.name}? Its salary voucher will be voided.`)) return;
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
			k("div", Vc, [k("button", {
				type: "button",
				class: j(["acc-btn", { "acc-btn-primary": n.value === "payslips" }]),
				onClick: b[0] ||= (e) => ae("payslips")
			}, "Payslips", 2), k("button", {
				type: "button",
				class: j(["acc-btn", { "acc-btn-primary": n.value === "attendance" }]),
				onClick: b[1] ||= (e) => ae("attendance")
			}, "Attendance", 2)]),
			i.value ? (N(), O("p", Hc, L(i.value), 1)) : D("", !0),
			r.value && g.value !== "form" ? (N(), O("p", Uc, L(r.value), 1)) : D("", !0),
			n.value === "attendance" ? (N(), O("section", Wc, [
				k("div", Gc, [b[19] ||= k("h2", null, "Attendance", -1), k("div", Kc, [U(k("input", {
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
				k("div", qc, [k("table", Jc, [b[21] ||= k("thead", null, [k("tr", null, [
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
					}, L(e.label), 9, Xc)), 64))], 8, Yc), [[B, e.status]])]),
					k("td", null, [U(k("input", {
						"onUpdate:modelValue": (t) => e.note = t,
						type: "text",
						class: "acc-input",
						maxlength: "120",
						"aria-label": `Note for ${e.name}`,
						disabled: !R(G).can.post
					}, null, 8, Zc), [[V, e.note]])])
				]))), 128)), c.value.length ? D("", !0) : (N(), O("tr", Qc, [...b[20] ||= [k("td", {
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
				}, L(l.value ? "Saving..." : "Save attendance"), 9, $c)) : D("", !0)
			])) : (N(), O(s, { key: 3 }, [
				g.value === "form" ? (N(), O("form", {
					key: 0,
					class: "acc-card acc-noprint",
					onSubmit: W(C, ["prevent"])
				}, [
					k("div", el, [k("h2", null, "Payslip " + L(p.value) + ": " + L(v.name), 1), k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: b[5] ||= (e) => g.value = ""
					}, "Cancel")]),
					k("div", tl, [
						k("label", nl, [b[22] ||= k("span", null, "Basic salary", -1), U(k("input", {
							"onUpdate:modelValue": b[6] ||= (e) => v.basic = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.basic]])]),
						k("label", rl, [b[23] ||= k("span", null, "Allowances", -1), U(k("input", {
							"onUpdate:modelValue": b[7] ||= (e) => v.allowances = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.allowances]])]),
						k("label", il, [b[24] ||= k("span", null, "Overtime or bonus", -1), U(k("input", {
							"onUpdate:modelValue": b[8] ||= (e) => v.overtime = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.overtime]])]),
						k("label", al, [b[25] ||= k("span", null, "Deduction for absent days", -1), U(k("input", {
							"onUpdate:modelValue": b[9] ||= (e) => v.absent_deduction = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.absent_deduction]])]),
						k("label", ol, [b[26] ||= k("span", null, "Other deductions (fines, late)", -1), U(k("input", {
							"onUpdate:modelValue": b[10] ||= (e) => v.other_deduction = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.other_deduction]])]),
						k("label", sl, [b[27] ||= k("span", null, "Income tax held back", -1), U(k("input", {
							"onUpdate:modelValue": b[11] ||= (e) => v.tax = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.tax]])]),
						k("label", cl, [k("span", null, "Advance to recover (owes " + L(R(Y)(v.advance) || "0.00") + ")", 1), U(k("input", {
							"onUpdate:modelValue": b[12] ||= (e) => v.deduct_advance = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.deduct_advance]])]),
						k("label", ll, [b[28] ||= k("span", null, "Paid on", -1), U(k("input", {
							"onUpdate:modelValue": b[13] ||= (e) => v.date = e,
							type: "date",
							class: "acc-input",
							required: ""
						}, null, 512), [[V, v.date]])]),
						k("label", ul, [b[29] ||= k("span", null, "Paid from", -1), U(k("select", {
							"onUpdate:modelValue": b[14] ||= (e) => v.account_id = e,
							class: "acc-select",
							required: ""
						}, [(N(!0), O(s, null, I(a.value, (e) => (N(), O("option", {
							key: e.id,
							value: e.id
						}, L(R(X)(e)), 9, dl))), 128))], 512), [[B, v.account_id]])])
					]),
					k("label", fl, [b[30] ||= k("span", null, "Notes", -1), U(k("input", {
						"onUpdate:modelValue": b[15] ||= (e) => v.notes = e,
						type: "text",
						class: "acc-input",
						maxlength: "255"
					}, null, 512), [[V, v.notes]])]),
					k("p", pl, [A(" Pay earned " + L(R(Y)(x.value) || "0.00") + " · Net to pay ", 1), k("strong", { class: j({ "acc-neg": ee.value < 0 }) }, L(R(J)(ee.value)), 3)]),
					r.value ? (N(), O("p", ml, L(r.value), 1)) : D("", !0),
					b[31] ||= k("button", {
						type: "submit",
						class: "acc-btn acc-btn-primary",
						style: { "margin-top": "16px" }
					}, "Post payslip", -1)
				], 32)) : D("", !0),
				g.value === "view" && _.value ? (N(), O("section", hl, [
					k("div", gl, [k("div", null, [k("h2", null, "Payslip " + L(m.value.month), 1), k("div", _l, L(R(G).organization), 1)]), k("div", vl, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: ie
					}, "Print"), k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: b[16] ||= (e) => g.value = ""
					}, "Close")])]),
					k("div", yl, [
						k("div", null, [
							b[32] ||= k("span", { class: "acc-muted acc-small" }, "Employee", -1),
							b[33] ||= k("br", null, null, -1),
							A(L(_.value.name), 1)
						]),
						_.value.code ? (N(), O("div", bl, [
							b[34] ||= k("span", { class: "acc-muted acc-small" }, "Employee number", -1),
							b[35] ||= k("br", null, null, -1),
							A(L(_.value.code), 1)
						])) : D("", !0),
						_.value.designation ? (N(), O("div", xl, [
							b[36] ||= k("span", { class: "acc-muted acc-small" }, "Job title", -1),
							b[37] ||= k("br", null, null, -1),
							A(L(_.value.designation), 1)
						])) : D("", !0),
						_.value.national_id ? (N(), O("div", Sl, [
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
					k("div", Cl, [k("div", wl, [k("table", Tl, [b[48] ||= k("thead", null, [k("tr", null, [k("th", null, "Earnings"), k("th", { class: "acc-num" }, "Amount")])], -1), k("tbody", null, [
						k("tr", null, [b[44] ||= k("td", null, "Basic salary", -1), k("td", El, L(R(Y)(_.value.payslip.basic) || "0.00"), 1)]),
						k("tr", null, [b[45] ||= k("td", null, "Allowances", -1), k("td", Dl, L(R(Y)(_.value.payslip.allowances) || "0.00"), 1)]),
						k("tr", null, [b[46] ||= k("td", null, "Overtime or bonus", -1), k("td", Ol, L(R(Y)(_.value.payslip.overtime) || "0.00"), 1)]),
						k("tr", kl, [b[47] ||= k("td", null, "Total earnings", -1), k("td", Al, L(R(Y)(re.value) || "0.00"), 1)])
					])])]), k("div", jl, [k("table", Ml, [b[54] ||= k("thead", null, [k("tr", null, [k("th", null, "Deductions"), k("th", { class: "acc-num" }, "Amount")])], -1), k("tbody", null, [
						k("tr", null, [b[49] ||= k("td", null, "Absent days", -1), k("td", Nl, L(R(Y)(_.value.payslip.absent_deduction) || "0.00"), 1)]),
						k("tr", null, [b[50] ||= k("td", null, "Other deductions", -1), k("td", Pl, L(R(Y)(_.value.payslip.other_deduction) || "0.00"), 1)]),
						k("tr", null, [b[51] ||= k("td", null, "Income tax", -1), k("td", Fl, L(R(Y)(_.value.payslip.tax) || "0.00"), 1)]),
						k("tr", null, [b[52] ||= k("td", null, "Advance recovered", -1), k("td", Il, L(R(Y)(_.value.payslip.advance_recovered) || "0.00"), 1)]),
						k("tr", Ll, [b[53] ||= k("td", null, "Total deductions", -1), k("td", Rl, L(R(Y)(E.value) || "0.00"), 1)])
					])])])]),
					k("p", zl, [
						b[55] ||= A("Net pay: ", -1),
						k("strong", null, L(R(J)(_.value.payslip.net)), 1),
						A(" · paid from " + L(_.value.payslip.paid_from), 1)
					]),
					_.value.payslip.notes ? (N(), O("p", Bl, L(_.value.payslip.notes), 1)) : D("", !0),
					b[56] ||= k("div", {
						class: "acc-row",
						style: {
							"margin-top": "48px",
							"justify-content": "space-between"
						}
					}, [k("span", null, "Employer signature: ____________________"), k("span", null, "Employee signature: ____________________")], -1)
				])) : D("", !0),
				k("section", { class: j(["acc-card", { "acc-print": g.value !== "view" }]) }, [k("div", Vl, [k("div", null, [k("h2", null, "Payroll for " + L(m.value.month), 1), k("div", Hl, L(m.value.days) + " days in the month · net paid so far " + L(R(J)(ne.value)), 1)]), k("div", Ul, [U(k("input", {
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
				}, "Export CSV")])]), k("div", Wl, [k("table", {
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
					k("td", Gl, L(e.attendance.present), 1),
					k("td", Kl, L(e.attendance.absent), 1),
					k("td", ql, L(e.attendance.leave), 1),
					e.payslip ? (N(), O(s, { key: 0 }, [
						k("td", Jl, L(R(Y)(e.payslip.basic + e.payslip.allowances + e.payslip.overtime)), 1),
						k("td", Yl, L(R(Y)(e.payslip.absent_deduction + e.payslip.other_deduction + e.payslip.tax + e.payslip.advance_recovered)), 1),
						k("td", Xl, L(R(Y)(e.payslip.net) || "0.00"), 1),
						k("td", null, [e.payslip.voucher_id ? (N(), O("button", {
							key: 0,
							type: "button",
							class: "acc-link",
							onClick: (t) => R(G).openVoucher = e.payslip.voucher_id
						}, L(e.payslip.voucher), 9, Zl)) : D("", !0)])
					], 64)) : (N(), O(s, { key: 1 }, [
						k("td", Ql, L(R(Y)(e.suggested.basic + e.suggested.allowances)), 1),
						k("td", $l, L(R(Y)(e.suggested.absent_deduction + e.suggested.tax + e.suggested.deduct_advance)), 1),
						k("td", eu, L(R(Y)(e.suggested.basic + e.suggested.allowances - e.suggested.absent_deduction - e.suggested.tax - e.suggested.deduct_advance)), 1),
						b[57] ||= k("td", { class: "acc-muted" }, "Not paid yet", -1)
					], 64)),
					k("td", tu, [k("div", nu, [e.payslip ? (N(), O(s, { key: 0 }, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => w(e)
					}, "View", 8, ru), R(G).can.manage ? (N(), O("button", {
						key: 0,
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => te(e)
					}, "Cancel", 8, iu)) : D("", !0)], 64)) : R(G).can.post ? (N(), O("button", {
						key: 1,
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => S(e)
					}, "Make payslip", 8, au)) : D("", !0)])])
				]))), 128)), m.value.rows.length ? D("", !0) : (N(), O("tr", ou, [...b[58] ||= [k("td", {
					colspan: "9",
					class: "acc-muted"
				}, "No employees yet. Add them under Employees.", -1)]]))])], 512)])], 2)
			], 64))
		]));
	}
}, cu = {
	key: 0,
	class: "acc-message acc-message-ok"
}, lu = {
	key: 1,
	class: "acc-message acc-message-bad"
}, uu = { class: "acc-card" }, du = { class: "acc-head" }, fu = { class: "acc-row" }, pu = {
	class: "acc-field",
	style: { width: "130px" }
}, mu = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "200px"
	}
}, hu = {
	key: 0,
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center"
	}
}, gu = { class: "acc-table-wrap" }, _u = { class: "acc-table" }, vu = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, yu = {
	key: 0,
	class: "acc-row",
	style: {
		gap: "6px",
		"justify-content": "flex-end"
	}
}, bu = ["onClick"], xu = ["onClick"], Su = { key: 0 }, Cu = {
	class: "acc-card acc-print",
	style: { "margin-top": "16px" }
}, wu = { class: "acc-head" }, Tu = { class: "acc-muted acc-small" }, Eu = { class: "acc-row acc-noprint" }, Du = { class: "acc-table-wrap" }, Ou = { class: "acc-group" }, ku = { colspan: "15" }, Au = ["onUpdate:modelValue", "aria-label"], ju = { class: "acc-num" }, Mu = { class: "acc-noprint" }, Nu = ["onClick"], Pu = { class: "acc-total" }, Fu = { class: "acc-num" }, Iu = ["disabled"], Lu = {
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
			if (!await Tn(`Delete cost centre ${e.code} ${e.name}?`)) return;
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
		async function y(e) {
			let t = await En(`Budget for the whole of ${d.value}: ${e.code} ${e.name}`, g(e) || "");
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
			a.value ? (N(), O("p", cu, L(a.value), 1)) : D("", !0),
			i.value ? (N(), O("p", lu, L(i.value), 1)) : D("", !0),
			k("section", uu, [
				k("div", du, [t[7] ||= k("div", null, [k("h2", null, "Cost centres"), k("div", { class: "acc-muted acc-small" }, "Branches, departments or projects. Pick one on a voucher line to see its own income and expense.")], -1), k("div", fu, [k("button", {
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
					k("label", pu, [t[8] ||= k("span", null, "Code", -1), U(k("input", {
						"onUpdate:modelValue": t[1] ||= (e) => o.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "20",
						required: ""
					}, null, 512), [[V, o.code]])]),
					k("label", mu, [t[9] ||= k("span", null, "Name", -1), U(k("input", {
						"onUpdate:modelValue": t[2] ||= (e) => o.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[V, o.name]])]),
					o.id ? (N(), O("label", hu, [U(k("input", {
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
				k("div", gu, [k("table", _u, [t[13] ||= k("thead", null, [k("tr", null, [
					k("th", { style: { width: "130px" } }, "Code"),
					k("th", null, "Name"),
					k("th")
				])], -1), k("tbody", null, [(N(!0), O(s, null, I(R(G).costCentres, (e) => (N(), O("tr", { key: e.id }, [
					k("td", null, L(e.code), 1),
					k("td", null, [A(L(e.name) + " ", 1), e.is_active ? D("", !0) : (N(), O("span", vu, "Not in use"))]),
					k("td", null, [R(G).can.manage ? (N(), O("div", yu, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => c(e)
					}, "Edit", 8, bu), k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => u(e)
					}, "Delete", 8, xu)])) : D("", !0)])
				]))), 128)), R(G).costCentres.length ? D("", !0) : (N(), O("tr", Su, [...t[12] ||= [k("td", {
					colspan: "3",
					class: "acc-muted"
				}, "No cost centres yet. They are optional.", -1)]]))])])])
			]),
			k("section", Cu, [
				k("div", wu, [k("div", null, [k("h2", null, "Budget " + L(d.value), 1), k("div", Tu, L(R(G).organization) + " · a figure per account per month", 1)]), k("div", Eu, [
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
				k("div", Du, [k("table", {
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
					k("tr", Ou, [k("td", ku, L(e.label), 1)]),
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
						}, null, 8, Au)), [[V, e.months[n]]]) : (N(), O(s, { key: 1 }, [A(L(R(Y)(e.months[n])), 1)], 64))])), 64)),
						k("td", ju, L(R(Y)(g(e))), 1),
						k("td", Mu, [R(G).can.manage ? (N(), O("button", {
							key: 0,
							type: "button",
							class: "acc-btn acc-btn-small",
							onClick: (t) => y(e)
						}, "Spread", 8, Nu)) : D("", !0)])
					]))), 128)),
					k("tr", Pu, [
						k("td", null, "Total " + L(e.label.toLowerCase()), 1),
						(N(), O(s, null, I(r, (t, n) => k("td", {
							key: t,
							class: "acc-num"
						}, L(R(Y)(_(n, e.type))), 1)), 64)),
						k("td", Fu, L(R(Y)(e.rows.reduce((e, t) => e + g(t), 0))), 1),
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
				}, L(p.value ? "Saving..." : "Save budget"), 9, Iu)) : D("", !0)
			])
		]));
	}
}, Ru = { class: "acc-row" }, zu = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "220px"
	}
}, Bu = ["label"], Vu = ["value"], Hu = {
	key: 0,
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "200px"
	}
}, Uu = ["value"], Wu = {
	key: 1,
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "280px"
	}
}, Gu = {
	key: 2,
	class: "acc-field",
	style: { width: "150px" }
}, Ku = {
	class: "acc-field",
	style: { width: "150px" }
}, qu = ["disabled"], Ju = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Yu = { class: "acc-head" }, Xu = { class: "acc-muted acc-small" }, Zu = { class: "acc-row acc-noprint" }, Qu = {
	key: 0,
	class: "acc-table-wrap"
}, $u = { class: "acc-table" }, ed = ["onClick"], td = { class: "acc-num" }, nd = { class: "acc-total" }, rd = { class: "acc-num" }, id = ["onClick"], ad = { class: "acc-num" }, od = { class: "acc-total" }, sd = ["onClick"], cd = { class: "acc-num" }, ld = { class: "acc-total" }, ud = { class: "acc-num" }, dd = { class: "acc-total" }, fd = {
	key: 1,
	class: "acc-table-wrap"
}, pd = { class: "acc-table" }, md = { class: "acc-group" }, hd = { colspan: "2" }, gd = ["onClick"], _d = { class: "acc-total" }, vd = { class: "acc-num" }, yd = { class: "acc-total" }, bd = { class: "acc-num" }, xd = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Sd = {
	key: 2,
	class: "acc-table-wrap"
}, Cd = { class: "acc-table" }, wd = ["onClick"], Td = { class: "acc-num" }, Ed = { class: "acc-num" }, Dd = { class: "acc-num" }, Od = { class: "acc-num" }, kd = { class: "acc-num" }, Ad = { key: 0 }, jd = { class: "acc-num" }, Md = { class: "acc-num" }, Nd = { class: "acc-num" }, Pd = { class: "acc-num" }, Fd = { class: "acc-num" }, Id = {
	key: 3,
	class: "acc-table-wrap"
}, Ld = { class: "acc-table" }, Rd = { class: "acc-num" }, zd = { class: "acc-num" }, Bd = { class: "acc-group" }, Vd = { class: "acc-num" }, Hd = { style: { "white-space": "nowrap" } }, Ud = ["onClick"], Wd = { class: "acc-num" }, Gd = { class: "acc-num" }, Kd = { class: "acc-num" }, qd = { class: "acc-num" }, Jd = {
	key: 4,
	class: "acc-table-wrap"
}, Yd = { class: "acc-table" }, Xd = ["onClick"], Zd = { class: "acc-num" }, Qd = { class: "acc-num" }, $d = { class: "acc-num" }, ef = { class: "acc-num" }, tf = { key: 0 }, nf = { class: "acc-num" }, rf = { class: "acc-num" }, af = { class: "acc-num" }, of = { class: "acc-num" }, sf = { class: "acc-num" }, cf = {
	class: "acc-small acc-muted",
	style: { margin: "8px 0 0" }
}, lf = { class: "acc-table-wrap" }, uf = { class: "acc-table" }, df = ["onClick"], ff = { class: "acc-num" }, pf = { class: "acc-num" }, mf = { class: "acc-num" }, hf = { class: "acc-table-wrap" }, gf = { class: "acc-table" }, _f = { class: "acc-num" }, vf = { class: "acc-num" }, yf = { class: "acc-num" }, bf = { key: 0 }, xf = { class: "acc-table-wrap" }, Sf = { class: "acc-table" }, Cf = ["onClick"], wf = { class: "acc-num" }, Tf = { class: "acc-num" }, Ef = { key: 0 }, Df = { class: "acc-num" }, Of = { class: "acc-table-wrap" }, kf = { class: "acc-table" }, Af = { class: "acc-num" }, jf = { class: "acc-tiles" }, Mf = { class: "acc-tile" }, Nf = { class: "acc-tile" }, Pf = { class: "acc-tile" }, Ff = { class: "acc-table-wrap" }, If = { class: "acc-table" }, Lf = ["onClick"], Rf = { class: "acc-num" }, zf = { class: "acc-num" }, Bf = { class: "acc-num" }, Vf = { class: "acc-num" }, Hf = { key: 0 }, Uf = { class: "acc-table-wrap" }, Wf = { class: "acc-table" }, Gf = { class: "acc-num" }, Kf = { class: "acc-num" }, qf = { class: "acc-num" }, Jf = {
	key: 8,
	class: "acc-table-wrap"
}, Yf = { class: "acc-table" }, Xf = { class: "acc-num" }, Zf = { class: "acc-num" }, Qf = { class: "acc-total" }, $f = { class: "acc-num" }, ep = {
	key: 9,
	class: "acc-table-wrap"
}, tp = { class: "acc-table" }, np = { class: "acc-group" }, rp = { colspan: "5" }, ip = ["onClick"], ap = { class: "acc-num" }, op = { class: "acc-num" }, sp = { class: "acc-num" }, cp = { class: "acc-total" }, lp = { class: "acc-num" }, up = { class: "acc-num" }, dp = { key: 0 }, fp = { class: "acc-num" }, pp = { class: "acc-num" }, mp = { class: "acc-num" }, hp = {
	key: 10,
	class: "acc-table-wrap"
}, gp = { class: "acc-table" }, _p = { class: "acc-group" }, vp = { class: "acc-num" }, yp = { class: "acc-num" }, bp = { class: "acc-num" }, xp = { style: { "padding-left": "28px" } }, Sp = { class: "acc-num" }, Cp = { class: "acc-num" }, wp = { key: 0 }, Tp = { class: "acc-num" }, Ep = { class: "acc-num" }, Dp = { class: "acc-num" }, Op = {
	key: 11,
	class: "acc-table-wrap"
}, kp = { class: "acc-table" }, Ap = { class: "acc-group" }, jp = { style: { "white-space": "nowrap" } }, Mp = ["onClick"], Np = { colspan: "5" }, Pp = { class: "acc-num" }, Fp = { class: "acc-num" }, Ip = { key: 0 }, Lp = { class: "acc-num" }, Rp = { class: "acc-num" }, zp = {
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
		}, [k("div", Ru, [
			k("label", zu, [u[6] ||= k("span", null, "Report", -1), U(k("select", {
				"onUpdate:modelValue": u[0] ||= (e) => r.name = e,
				class: "acc-select",
				onChange: p
			}, [(N(), O(s, null, I(n, (e) => k("optgroup", {
				key: e,
				label: e
			}, [(N(!0), O(s, null, I(t.filter((t) => t.group === e), (e) => (N(), O("option", {
				key: e.name,
				value: e.name
			}, L(e.label), 9, Vu))), 128))], 8, Bu)), 64))], 544), [[B, r.name]])]),
			d("account") ? (N(), O("label", Hu, [u[7] ||= k("span", null, "Account", -1), U(k("select", {
				"onUpdate:modelValue": u[1] ||= (e) => r.account_id = e,
				class: "acc-select"
			}, [(N(!0), O(s, null, I(f.value, (e) => (N(), O("option", {
				key: e.id,
				value: e.id
			}, L(R(X)(e)), 9, Uu))), 128))], 512), [[B, r.account_id]])])) : D("", !0),
			d("party") ? (N(), O("div", Wu, [u[8] ||= k("span", null, "Party", -1), ue(cr, {
				modelValue: r.party,
				"onUpdate:modelValue": u[2] ||= (e) => r.party = e
			}, null, 8, ["modelValue"])])) : D("", !0),
			d("range") ? (N(), O("label", Gu, [u[9] ||= k("span", null, "From", -1), U(k("input", {
				"onUpdate:modelValue": u[3] ||= (e) => r.from = e,
				type: "date",
				class: "acc-input"
			}, null, 512), [[V, r.from]])])) : D("", !0),
			k("label", Ku, [k("span", null, L(d("asof") ? "As of" : "To"), 1), U(k("input", {
				"onUpdate:modelValue": u[4] ||= (e) => r.to = e,
				type: "date",
				class: "acc-input",
				required: ""
			}, null, 512), [[V, r.to]])]),
			k("button", {
				type: "submit",
				class: "acc-btn acc-btn-primary",
				disabled: c.value
			}, L(c.value ? "Working..." : "Show"), 9, qu)
		]), o.value ? (N(), O("p", Ju, L(o.value), 1)) : D("", !0)], 32), i.value ? (N(), O("section", {
			key: 0,
			ref_key: "results",
			ref: l,
			class: "acc-card acc-print"
		}, [k("div", Yu, [k("div", null, [k("h2", null, L(v.value), 1), k("div", Xu, [
			A(L(R(G).organization) + " ", 1),
			i.value.account ? (N(), O(s, { key: 0 }, [A(" · " + L(i.value.account.code) + " " + L(i.value.account.name), 1)], 64)) : D("", !0),
			i.value.party ? (N(), O(s, { key: 1 }, [A(" · " + L(i.value.party.name), 1)], 64)) : D("", !0),
			A(" · " + L(y.value), 1)
		])]), k("div", Zu, [k("button", {
			type: "button",
			class: "acc-btn acc-btn-small",
			onClick: x
		}, "Print"), k("button", {
			type: "button",
			class: "acc-btn acc-btn-small",
			onClick: u[5] ||= (e) => R($)(l.value, a.value)
		}, "Export CSV")])]), a.value === "profit-loss" ? (N(), O("div", Qu, [k("table", $u, [k("tbody", null, [
			u[13] ||= k("tr", { class: "acc-group" }, [k("td", { colspan: "2" }, "Income")], -1),
			(N(!0), O(s, null, I(i.value.income, (e) => (N(), O("tr", { key: e.id }, [k("td", null, [k("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, L(e.code) + " " + L(e.name), 9, ed)]), k("td", td, L(R(Y)(e.amount)), 1)]))), 128)),
			k("tr", nd, [u[10] ||= k("td", null, "Total income", -1), k("td", rd, L(R(Y)(i.value.total_income) || "0.00"), 1)]),
			u[14] ||= k("tr", { class: "acc-group" }, [k("td", { colspan: "2" }, "Cost of goods sold")], -1),
			(N(!0), O(s, null, I(i.value.cost, (e) => (N(), O("tr", { key: e.id }, [k("td", null, [k("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, L(e.code) + " " + L(e.name), 9, id)]), k("td", ad, L(R(Y)(e.amount)), 1)]))), 128)),
			k("tr", od, [u[11] ||= k("td", null, "Gross profit", -1), k("td", { class: j(["acc-num", { "acc-neg": i.value.gross_profit < 0 }]) }, L(R(Y)(i.value.gross_profit) || "0.00"), 3)]),
			u[15] ||= k("tr", { class: "acc-group" }, [k("td", { colspan: "2" }, "Expenses")], -1),
			(N(!0), O(s, null, I(i.value.expenses, (e) => (N(), O("tr", { key: e.id }, [k("td", null, [k("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, L(e.code) + " " + L(e.name), 9, sd)]), k("td", cd, L(R(Y)(e.amount)), 1)]))), 128)),
			k("tr", ld, [u[12] ||= k("td", null, "Total expenses", -1), k("td", ud, L(R(Y)(i.value.total_expenses) || "0.00"), 1)]),
			k("tr", dd, [k("td", null, L(i.value.net_profit < 0 ? "Net loss" : "Net profit"), 1), k("td", { class: j(["acc-num", i.value.net_profit < 0 ? "acc-neg" : "acc-pos"]) }, L(R(Y)(Math.abs(i.value.net_profit)) || "0.00"), 3)])
		])])])) : a.value === "balance-sheet" ? (N(), O("div", fd, [k("table", pd, [k("tbody", null, [(N(!0), O(s, null, I([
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
			k("tr", md, [k("td", hd, L(e), 1)]),
			(N(!0), O(s, null, I(t, (e) => (N(), O("tr", { key: e.name }, [k("td", null, [e.id ? (N(), O("button", {
				key: 0,
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, L(e.code) + " " + L(e.name), 9, gd)) : (N(), O(s, { key: 1 }, [A(L(e.name), 1)], 64))]), k("td", { class: j(["acc-num", { "acc-neg": e.amount < 0 }]) }, L(R(Y)(e.amount)), 3)]))), 128)),
			k("tr", _d, [k("td", null, "Total " + L(e.toLowerCase()), 1), k("td", vd, L(R(Y)(n) || "0.00"), 1)])
		], 64))), 128)), k("tr", yd, [u[16] ||= k("td", null, "Liabilities plus equity", -1), k("td", bd, L(R(Y)(i.value.total_liabilities + i.value.total_equity) || "0.00"), 1)])])]), i.value.balanced ? D("", !0) : (N(), O("p", xd, "The two sides do not match. Check for a voucher posted outside Accounts."))])) : a.value === "trial-balance" ? (N(), O("div", Sd, [k("table", Cd, [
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
				}, L(e.name), 9, wd)]),
				k("td", Td, L(R(Y)(e.opening)), 1),
				k("td", Ed, L(R(Y)(e.debit)), 1),
				k("td", Dd, L(R(Y)(e.credit)), 1),
				k("td", Od, L(R(Y)(e.closing_debit)), 1),
				k("td", kd, L(R(Y)(e.closing_credit)), 1)
			]))), 128)), i.value.rows.length ? D("", !0) : (N(), O("tr", Ad, [...u[17] ||= [k("td", {
				colspan: "7",
				class: "acc-muted"
			}, "Nothing posted in this period.", -1)]]))]),
			k("tfoot", null, [k("tr", null, [
				u[18] ||= k("td", { colspan: "2" }, "Total", -1),
				k("td", jd, L(R(Y)(i.value.totals.opening)), 1),
				k("td", Md, L(R(Y)(i.value.totals.debit)), 1),
				k("td", Nd, L(R(Y)(i.value.totals.credit)), 1),
				k("td", Pd, L(R(Y)(i.value.totals.closing_debit)), 1),
				k("td", Fd, L(R(Y)(i.value.totals.closing_credit)), 1)
			])])
		])])) : b.value ? (N(), O("div", Id, [k("table", Ld, [
			k("thead", null, [k("tr", null, [
				u[20] ||= k("th", null, "Date", -1),
				u[21] ||= k("th", null, "Voucher", -1),
				u[22] ||= k("th", null, "Type", -1),
				k("th", null, L(a.value === "party-ledger" ? "Account" : "Party"), 1),
				u[23] ||= k("th", null, "Details", -1),
				k("th", Rd, L(a.value === "cash-book" || a.value === "bank-book" ? "Received" : "Debit"), 1),
				k("th", zd, L(a.value === "cash-book" || a.value === "bank-book" ? "Paid" : "Credit"), 1),
				u[24] ||= k("th", { class: "acc-num" }, "Balance", -1)
			])]),
			k("tbody", null, [k("tr", Bd, [u[25] ||= k("td", { colspan: "7" }, "Opening balance", -1), k("td", Vd, L(R(Y)(i.value.opening) || "0.00"), 1)]), (N(!0), O(s, null, I(i.value.rows, (e, t) => (N(), O("tr", { key: t }, [
				k("td", Hd, L(e.date), 1),
				k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => R(G).openVoucher = e.voucher_id
				}, L(e.number), 9, Ud)]),
				k("td", null, L(R(Q)(e.type)), 1),
				k("td", null, L(a.value === "party-ledger" ? e.account : e.party), 1),
				k("td", null, L(e.text), 1),
				k("td", Wd, L(R(Y)(e.debit)), 1),
				k("td", Gd, L(R(Y)(e.credit)), 1),
				k("td", { class: j(["acc-num", { "acc-neg": e.balance < 0 }]) }, L(R(Y)(e.balance) || "0.00"), 3)
			]))), 128))]),
			k("tfoot", null, [k("tr", null, [
				u[26] ||= k("td", { colspan: "5" }, "Closing balance", -1),
				k("td", Kd, L(R(Y)(i.value.debit)), 1),
				k("td", qd, L(R(Y)(i.value.credit)), 1),
				k("td", { class: j(["acc-num", { "acc-neg": i.value.closing < 0 }]) }, L(R(Y)(i.value.closing) || "0.00"), 3)
			])])
		]), u[27] ||= k("p", {
			class: "acc-small acc-muted",
			style: { margin: "8px 0 0" }
		}, " A positive balance is a debit balance (money you hold or are owed); a negative one is a credit balance (money you owe). ", -1)])) : a.value === "receivables" || a.value === "payables" ? (N(), O("div", Jd, [k("table", Yd, [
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
				}, L(e.name), 9, Xd)) : (N(), O(s, { key: 1 }, [A(L(e.name), 1)], 64))]),
				k("td", Zd, L(R(Y)(e.b0)), 1),
				k("td", Qd, L(R(Y)(e.b30)), 1),
				k("td", $d, L(R(Y)(e.b60)), 1),
				k("td", ef, L(R(Y)(e.b90)), 1),
				k("td", { class: j(["acc-num", { "acc-neg": e.balance < 0 }]) }, L(R(Y)(e.balance)), 3)
			]))), 128)), i.value.rows.length ? D("", !0) : (N(), O("tr", tf, [...u[33] ||= [k("td", {
				colspan: "6",
				class: "acc-muted"
			}, "Nothing outstanding.", -1)]]))]),
			k("tfoot", null, [k("tr", null, [
				u[34] ||= k("td", null, "Total", -1),
				k("td", nf, L(R(Y)(i.value.totals.b0)), 1),
				k("td", rf, L(R(Y)(i.value.totals.b30)), 1),
				k("td", af, L(R(Y)(i.value.totals.b60)), 1),
				k("td", of, L(R(Y)(i.value.totals.b90)), 1),
				k("td", sf, L(R(Y)(i.value.totals.balance) || "0.00"), 1)
			])])
		]), k("p", cf, " A negative balance is an advance: " + L(a.value === "receivables" ? "the customer paid more than billed" : "you paid more than billed") + ". ", 1)])) : a.value === "cash-bank" ? (N(), O(s, { key: 5 }, [
			k("div", lf, [k("table", uf, [u[35] ||= k("thead", null, [k("tr", null, [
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
				}, L(e.code) + " " + L(e.name), 9, df)]),
				k("td", ff, L(R(Y)(e.opening) || "0.00"), 1),
				k("td", pf, L(R(Y)(e.received)), 1),
				k("td", mf, L(R(Y)(e.paid)), 1),
				k("td", { class: j(["acc-num", { "acc-neg": e.closing < 0 }]) }, L(R(Y)(e.closing) || "0.00"), 3)
			]))), 128))])])]),
			u[38] ||= k("h3", null, "Day by day (all cash and bank accounts)", -1),
			k("div", hf, [k("table", gf, [u[37] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Date"),
				k("th", { class: "acc-num" }, "Opening"),
				k("th", { class: "acc-num" }, "Received"),
				k("th", { class: "acc-num" }, "Paid"),
				k("th", { class: "acc-num" }, "Closing")
			])], -1), k("tbody", null, [(N(!0), O(s, null, I(i.value.days, (e) => (N(), O("tr", { key: e.date }, [
				k("td", null, L(e.date), 1),
				k("td", _f, L(R(Y)(e.opening) || "0.00"), 1),
				k("td", vf, L(R(Y)(e.received)), 1),
				k("td", yf, L(R(Y)(e.paid)), 1),
				k("td", { class: j(["acc-num", { "acc-neg": e.closing < 0 }]) }, L(R(Y)(e.closing) || "0.00"), 3)
			]))), 128)), i.value.days.length ? D("", !0) : (N(), O("tr", bf, [...u[36] ||= [k("td", {
				colspan: "5",
				class: "acc-muted"
			}, "No cash or bank movement in this period.", -1)]]))])])])
		], 64)) : a.value === "income" || a.value === "expenses" ? (N(), O(s, { key: 6 }, [
			k("div", xf, [k("table", Sf, [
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
					}, L(e.code) + " " + L(e.name), 9, Cf)]),
					k("td", wf, L(R(Y)(e.amount)), 1),
					k("td", Tf, L(i.value.total ? `${Math.round(e.amount / i.value.total * 100)}%` : ""), 1)
				]))), 128)), i.value.rows.length ? D("", !0) : (N(), O("tr", Ef, [...u[39] ||= [k("td", {
					colspan: "3",
					class: "acc-muted"
				}, "Nothing in this period.", -1)]]))]),
				k("tfoot", null, [k("tr", null, [
					u[40] ||= k("td", null, "Total", -1),
					k("td", Df, L(R(Y)(i.value.total) || "0.00"), 1),
					u[41] ||= k("td", null, null, -1)
				])])
			])]),
			u[44] ||= k("h3", null, "By month", -1),
			k("div", Of, [k("table", kf, [u[43] ||= k("thead", null, [k("tr", null, [k("th", null, "Month"), k("th", { class: "acc-num" }, "Amount")])], -1), k("tbody", null, [(N(!0), O(s, null, I(i.value.months, (e) => (N(), O("tr", { key: e.month }, [k("td", null, L(e.month), 1), k("td", Af, L(R(Y)(e.amount)), 1)]))), 128))])])])
		], 64)) : a.value === "sales" || a.value === "purchases" ? (N(), O(s, { key: 7 }, [
			k("div", jf, [
				k("div", Mf, [k("span", null, L(a.value === "sales" ? "Sales" : "Purchases") + " (" + L(i.value.count) + ")", 1), k("strong", null, L(R(J)(i.value.gross)), 1)]),
				k("div", Nf, [u[45] ||= k("span", null, "Returns", -1), k("strong", null, L(R(J)(i.value.returns)), 1)]),
				k("div", Pf, [u[46] ||= k("span", null, "Net", -1), k("strong", null, L(R(J)(i.value.net)), 1)])
			]),
			k("h3", null, "By " + L(a.value === "sales" ? "customer" : "supplier"), 1),
			k("div", Ff, [k("table", If, [k("thead", null, [k("tr", null, [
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
				}, L(e.name), 9, Lf)) : (N(), O(s, { key: 1 }, [A(L(e.name), 1)], 64))]),
				k("td", Rf, L(e.count), 1),
				k("td", zf, L(R(Y)(e.gross)), 1),
				k("td", Bf, L(R(Y)(e.returns)), 1),
				k("td", Vf, L(R(Y)(e.net)), 1)
			]))), 128)), i.value.rows.length ? D("", !0) : (N(), O("tr", Hf, [...u[51] ||= [k("td", {
				colspan: "5",
				class: "acc-muted"
			}, "Nothing in this period.", -1)]]))])])]),
			u[53] ||= k("h3", null, "By day", -1),
			k("div", Uf, [k("table", Wf, [u[52] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Date"),
				k("th", { class: "acc-num" }, "Amount"),
				k("th", { class: "acc-num" }, "Returns"),
				k("th", { class: "acc-num" }, "Net")
			])], -1), k("tbody", null, [(N(!0), O(s, null, I(i.value.days, (e) => (N(), O("tr", { key: e.date }, [
				k("td", null, L(e.date), 1),
				k("td", Gf, L(R(Y)(e.gross)), 1),
				k("td", Kf, L(R(Y)(e.returns)), 1),
				k("td", qf, L(R(Y)(e.net)), 1)
			]))), 128))])])])
		], 64)) : a.value === "tax" ? (N(), O("div", Jf, [k("table", Yf, [k("tbody", null, [
			k("tr", null, [u[54] ||= k("td", null, "Tax charged on sales", -1), k("td", Xf, L(R(Y)(i.value.output) || "0.00"), 1)]),
			k("tr", null, [u[55] ||= k("td", null, "Tax paid on purchases", -1), k("td", Zf, L(R(Y)(i.value.input) || "0.00"), 1)]),
			k("tr", Qf, [k("td", null, L(i.value.payable < 0 ? "Refundable" : "Payable"), 1), k("td", $f, L(R(Y)(Math.abs(i.value.payable)) || "0.00"), 1)])
		])])])) : a.value === "budget" ? (N(), O("div", ep, [k("table", tp, [
			u[61] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Account"),
				k("th", { class: "acc-num" }, "Budget"),
				k("th", { class: "acc-num" }, "Actual"),
				k("th", { class: "acc-num" }, "Better or worse"),
				k("th", { class: "acc-num" }, "Used")
			])], -1),
			k("tbody", null, [(N(), O(s, null, I(["income", "expense"], (e) => (N(), O(s, { key: e }, [
				k("tr", np, [k("td", rp, L(e === "income" ? "Income" : "Costs and expenses"), 1)]),
				(N(!0), O(s, null, I(i.value.rows.filter((t) => t.type === e), (e) => (N(), O("tr", { key: e.id }, [
					k("td", null, [k("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => g(e.id)
					}, L(e.code) + " " + L(e.name), 9, ip)]),
					k("td", ap, L(R(Y)(e.budget)), 1),
					k("td", op, L(R(Y)(e.actual)), 1),
					k("td", { class: j(["acc-num", e.variance < 0 ? "acc-neg" : "acc-pos"]) }, L(R(Y)(e.variance)), 3),
					k("td", sp, L(e.used === null ? "" : `${e.used}%`), 1)
				]))), 128)),
				k("tr", cp, [
					k("td", null, "Total " + L(e === "income" ? "income" : "costs and expenses"), 1),
					k("td", lp, L(R(Y)(i.value[`${e}_budget`]) || "0.00"), 1),
					k("td", up, L(R(Y)(i.value[`${e}_actual`]) || "0.00"), 1),
					u[56] ||= k("td", null, null, -1),
					u[57] ||= k("td", null, null, -1)
				])
			], 64))), 64)), i.value.rows.length ? D("", !0) : (N(), O("tr", dp, [...u[58] ||= [k("td", {
				colspan: "5",
				class: "acc-muted"
			}, "No budget and nothing posted in this period.", -1)]]))]),
			k("tfoot", null, [k("tr", null, [
				u[59] ||= k("td", null, "Profit", -1),
				k("td", fp, L(R(Y)(i.value.profit_budget) || "0.00"), 1),
				k("td", pp, L(R(Y)(i.value.profit_actual) || "0.00"), 1),
				k("td", mp, L(R(Y)(i.value.profit_actual - i.value.profit_budget)), 1),
				u[60] ||= k("td", null, null, -1)
			])])
		])])) : a.value === "cost-centres" ? (N(), O("div", hp, [k("table", gp, [
			u[65] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Cost centre"),
				k("th", { class: "acc-num" }, "Income"),
				k("th", { class: "acc-num" }, "Costs and expenses"),
				k("th", { class: "acc-num" }, "Net")
			])], -1),
			k("tbody", null, [(N(!0), O(s, null, I(i.value.rows, (e, t) => (N(), O(s, { key: t }, [k("tr", _p, [
				k("td", null, L(e.code) + " " + L(e.name), 1),
				k("td", vp, L(R(Y)(e.income)), 1),
				k("td", yp, L(R(Y)(e.expense)), 1),
				k("td", bp, L(R(Y)(e.net)), 1)
			]), (N(!0), O(s, null, I(e.accounts, (e) => (N(), O("tr", { key: `${t}-${e.id}` }, [
				k("td", xp, L(e.code) + " " + L(e.name), 1),
				k("td", Sp, L(e.type === "income" ? R(Y)(e.amount) : ""), 1),
				k("td", Cp, L(e.type === "expense" ? R(Y)(e.amount) : ""), 1),
				u[62] ||= k("td", null, null, -1)
			]))), 128))], 64))), 128)), i.value.rows.length ? D("", !0) : (N(), O("tr", wp, [...u[63] ||= [k("td", {
				colspan: "4",
				class: "acc-muted"
			}, "Nothing posted in this period.", -1)]]))]),
			k("tfoot", null, [k("tr", null, [
				u[64] ||= k("td", null, "Total", -1),
				k("td", Tp, L(R(Y)(i.value.total_income) || "0.00"), 1),
				k("td", Ep, L(R(Y)(i.value.total_expense) || "0.00"), 1),
				k("td", Dp, L(R(Y)(i.value.total_net) || "0.00"), 1)
			])])
		])])) : a.value === "day-book" ? (N(), O("div", Op, [k("table", kp, [
			u[70] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Date"),
				k("th", null, "Voucher"),
				k("th", null, "Account"),
				k("th", null, "Party"),
				k("th", null, "Details"),
				k("th", { class: "acc-num" }, "Debit"),
				k("th", { class: "acc-num" }, "Credit")
			])], -1),
			k("tbody", null, [(N(!0), O(s, null, I(i.value.rows, (e) => (N(), O(s, { key: e.id }, [k("tr", Ap, [
				k("td", jp, L(e.date), 1),
				k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => R(G).openVoucher = e.id
				}, L(e.number), 9, Mp)]),
				k("td", Np, [A(L(R(Q)(e.type)), 1), e.narration ? (N(), O(s, { key: 0 }, [A(" · " + L(e.narration), 1)], 64)) : D("", !0)])
			]), (N(!0), O(s, null, I(e.lines, (t, n) => (N(), O("tr", { key: `${e.id}-${n}` }, [
				u[66] ||= k("td", null, null, -1),
				u[67] ||= k("td", null, null, -1),
				k("td", null, L(t.account), 1),
				k("td", null, L(t.party), 1),
				k("td", null, L(t.memo), 1),
				k("td", Pp, L(R(Y)(t.debit)), 1),
				k("td", Fp, L(R(Y)(t.credit)), 1)
			]))), 128))], 64))), 128)), i.value.rows.length ? D("", !0) : (N(), O("tr", Ip, [...u[68] ||= [k("td", {
				colspan: "7",
				class: "acc-muted"
			}, "Nothing posted in this period.", -1)]]))]),
			k("tfoot", null, [k("tr", null, [
				u[69] ||= k("td", { colspan: "5" }, "Total", -1),
				k("td", Lp, L(R(Y)(i.value.total)), 1),
				k("td", Rp, L(R(Y)(i.value.total)), 1)
			])])
		])])) : D("", !0)], 512)) : D("", !0)]));
	}
}, Bp = { class: "acc-grid" }, Vp = { class: "acc-field" }, Hp = { class: "acc-field" }, Up = ["value"], Wp = { class: "acc-field" }, Gp = ["value"], Kp = { class: "acc-field" }, qp = ["value"], Jp = ["onUpdate:modelValue"], Yp = { class: "acc-card" }, Xp = ["disabled"], Zp = ["disabled"], Qp = {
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
				k("div", Bp, [
					k("label", Vp, [o[4] ||= k("span", null, "Books closed up to (nothing can be posted or voided on or before this date)", -1), U(k("input", {
						"onUpdate:modelValue": o[0] ||= (e) => r.lock_date = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, r.lock_date]])]),
					k("label", Hp, [o[5] ||= k("span", null, "Financial year starts in", -1), U(k("select", {
						"onUpdate:modelValue": o[1] ||= (e) => r.fiscal_start_month = e,
						class: "acc-select"
					}, [(N(), O(s, null, I(t, (e, t) => k("option", {
						key: e,
						value: t + 1
					}, L(e), 9, Up)), 64))], 512), [[
						B,
						r.fiscal_start_month,
						void 0,
						{ number: !0 }
					]])]),
					k("label", Wp, [o[7] ||= k("span", null, "Cash sales go into", -1), U(k("select", {
						"onUpdate:modelValue": o[2] ||= (e) => r.cash_account_id = e,
						class: "acc-select"
					}, [o[6] ||= k("option", { value: null }, "Cash in hand (default)", -1), (N(!0), O(s, null, I(R(Z)((e) => e.kind === "cash"), (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, Gp))), 128))], 512), [[B, r.cash_account_id]])]),
					k("label", Kp, [o[9] ||= k("span", null, "Card, transfer and cheque payments go into", -1), U(k("select", {
						"onUpdate:modelValue": o[3] ||= (e) => r.bank_account_id = e,
						class: "acc-select"
					}, [o[8] ||= k("option", { value: null }, "Bank account (default)", -1), (N(!0), O(s, null, I(R(Z)((e) => e.kind === "bank"), (e) => (N(), O("option", {
						key: e.id,
						value: e.id
					}, L(R(X)(e)), 9, qp))), 128))], 512), [[B, r.bank_account_id]])])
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
				}, null, 8, Jp), [[z, r.auto[e]]]), k("span", null, L(t), 1)])), 64)),
				o[12] ||= k("div", {
					class: "acc-row",
					style: { "margin-top": "16px" }
				}, [k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Save settings")], -1)
			], 32),
			k("section", Yp, [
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
				}, L(a.value === "sync" ? "Working..." : "Post missing vouchers"), 9, Xp),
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
				}, L(a.value === "stock" ? "Working..." : "Match inventory to stock value"), 9, Zp)
			])
		]));
	}
}, $p = { class: "acc-dialog acc-print" }, em = {
	key: 0,
	class: "acc-message acc-message-bad"
}, tm = {
	key: 1,
	class: "acc-muted"
}, nm = { class: "acc-head" }, rm = { class: "acc-badge" }, im = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, am = { class: "acc-grid" }, om = { key: 0 }, sm = { key: 1 }, cm = { key: 2 }, lm = {
	key: 0,
	style: { margin: "12px 0 0" }
}, um = {
	key: 1,
	class: "acc-message acc-message-bad"
}, dm = {
	class: "acc-table-wrap",
	style: { "margin-top": "12px" }
}, fm = { class: "acc-table" }, pm = { key: 0 }, mm = {
	key: 1,
	class: "acc-num"
}, hm = { key: 0 }, gm = {
	key: 1,
	class: "acc-num"
}, _m = { class: "acc-num" }, vm = { class: "acc-num" }, ym = ["colspan"], bm = { class: "acc-num" }, xm = { class: "acc-num" }, Sm = {
	key: 2,
	class: "acc-muted acc-small",
	style: { "margin-top": "12px" }
}, Cm = {
	key: 3,
	class: "acc-noprint",
	style: { "margin-top": "16px" }
}, wm = {
	key: 1,
	class: "acc-row"
}, Tm = {
	class: "acc-field",
	style: { flex: "1" }
}, Em = {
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
		}, [k("div", $p, [
			n.value ? (N(), O("p", em, L(n.value), 1)) : D("", !0),
			!t.value && !n.value ? (N(), O("p", tm, "Loading...")) : D("", !0),
			t.value ? (N(), O(s, { key: 2 }, [
				k("div", nm, [k("h2", null, [
					A(L(t.value.number) + " ", 1),
					k("span", rm, L(R(Q)(t.value.type)), 1),
					t.value.status === "void" ? (N(), O("span", im, "Void")) : D("", !0)
				]), k("div", { class: "acc-row acc-noprint" }, [k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: u
				}, "Print"), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: l
				}, "Close")])]),
				k("div", am, [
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
					t.value.payee ? (N(), O("div", om, [
						o[7] ||= k("span", { class: "acc-muted acc-small" }, "Party", -1),
						o[8] ||= k("br", null, null, -1),
						A(L(t.value.payee), 1)
					])) : D("", !0),
					t.value.reference ? (N(), O("div", sm, [
						o[9] ||= k("span", { class: "acc-muted acc-small" }, "Reference", -1),
						o[10] ||= k("br", null, null, -1),
						A(L(t.value.reference), 1)
					])) : D("", !0),
					t.value.currency ? (N(), O("div", cm, [
						o[11] ||= k("span", { class: "acc-muted acc-small" }, "Entered in", -1),
						o[12] ||= k("br", null, null, -1),
						A(L(t.value.currency) + " at " + L(t.value.rate), 1)
					])) : D("", !0)
				]),
				t.value.narration ? (N(), O("p", lm, L(t.value.narration), 1)) : D("", !0),
				t.value.void_reason ? (N(), O("p", um, "Void: " + L(t.value.void_reason), 1)) : D("", !0),
				k("div", dm, [k("table", fm, [
					k("thead", null, [k("tr", null, [
						o[13] ||= k("th", null, "Account", -1),
						o[14] ||= k("th", null, "Party", -1),
						o[15] ||= k("th", null, "Note", -1),
						a.value ? (N(), O("th", pm, "Cost centre")) : D("", !0),
						t.value.currency ? (N(), O("th", mm, L(t.value.currency), 1)) : D("", !0),
						o[16] ||= k("th", { class: "acc-num" }, "Debit", -1),
						o[17] ||= k("th", { class: "acc-num" }, "Credit", -1)
					])]),
					k("tbody", null, [(N(!0), O(s, null, I(t.value.lines, (e, n) => (N(), O("tr", { key: n }, [
						k("td", null, L(e.account), 1),
						k("td", null, L(e.party), 1),
						k("td", null, L(e.memo), 1),
						a.value ? (N(), O("td", hm, L(e.cost_centre), 1)) : D("", !0),
						t.value.currency ? (N(), O("td", gm, L(R(Y)(e.fc_debit || e.fc_credit)), 1)) : D("", !0),
						k("td", _m, L(R(Y)(e.debit)), 1),
						k("td", vm, L(R(Y)(e.credit)), 1)
					]))), 128))]),
					k("tfoot", null, [k("tr", null, [
						k("td", { colspan: 3 + +!!a.value + +!!t.value.currency }, "Total", 8, ym),
						k("td", bm, L(R(Y)(t.value.amount)), 1),
						k("td", xm, L(R(Y)(t.value.amount)), 1)
					])])
				])]),
				t.value.source_type ? (N(), O("p", Sm, " This voucher belongs to another record (a sale, purchase, asset, cheque, payslip or purchase return) and follows it. Change or cancel that record instead. ")) : R(G).can.manage && t.value.status === "posted" ? (N(), O("div", Cm, [i.value ? (N(), O("div", wm, [
					k("label", Tm, [o[18] ||= k("span", null, "Reason for voiding", -1), U(k("input", {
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
}, Dm = { class: "acc" }, Om = {
	key: 0,
	class: "acc-message acc-message-bad"
}, km = {
	class: "acc-nav",
	"aria-label": "Accounts sections"
}, Am = ["aria-current", "onClick"], jm = {
	key: 2,
	class: "acc-muted"
}, Mm = {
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
			default: hn(() => [k("div", Dm, [
				ue(R(n), {
					title: "Accounts",
					description: "Vouchers, cash and bank, cheques, payroll, budgets, and the books up to the balance sheet."
				}),
				c.value ? (N(), O("p", Om, L(c.value), 1)) : D("", !0),
				R(G).ready ? (N(), O(s, { key: 1 }, [
					k("nav", km, [(N(!0), O(s, null, I(a.value, (e) => (N(), O("button", {
						key: e.name,
						type: "button",
						class: j(["acc-tab", { "acc-tab-on": o.value === e.name }]),
						"aria-current": o.value === e.name ? "page" : void 0,
						onClick: (t) => u(e.name)
					}, L(e.label), 11, Am))), 128))]),
					o.value === "overview" ? (N(), E(tr, {
						key: 0,
						onReport: d,
						onGo: u
					})) : o.value === "vouchers" ? (N(), E(pi, { key: "all" })) : o.value === "expenses" ? (N(), E(pi, {
						key: "expense",
						preset: "expense"
					})) : o.value === "purchase-returns" ? (N(), E(hs, { key: 3 })) : o.value === "cheques" ? (N(), E(cc, { key: 4 })) : o.value === "reconcile" ? (N(), E(Bc, { key: 5 })) : o.value === "payroll" ? (N(), E(su, { key: 6 })) : o.value === "budgets" ? (N(), E(Lu, {
						key: 7,
						onReport: d
					})) : o.value === "assets" ? (N(), E(Fa, { key: 8 })) : o.value === "employees" ? (N(), E(jo, {
						key: 9,
						onReport: d
					})) : o.value === "chart" ? (N(), E(Wi, {
						key: 10,
						onReport: d
					})) : o.value === "reports" ? (N(), E(zp, { key: 11 })) : o.value === "settings" ? (N(), E(Qp, { key: 12 })) : D("", !0),
					R(G).openVoucher ? (N(), E(Em, { key: 13 })) : D("", !0)
				], 64)) : c.value ? D("", !0) : (N(), O("p", jm, "Loading..."))
			])]),
			_: 1
		})], 64));
	}
};
// plugins/accounts/ui/src/main.js
function Nm(e) {
	e.i18n.addMessages("en", { title: "Accounts" }), e.registerPage("Accounts", Mm);
}
export { Nm as default };
