var { BaseTransition: e, BaseTransitionPropsValidators: t, Comment: n, DeprecationTypes: r, EffectScope: i, ErrorCodes: a, ErrorTypeStrings: o, Fragment: s, KeepAlive: c, ReactiveEffect: l, Static: u, Suspense: d, Teleport: f, Text: p, TrackOpTypes: m, Transition: h, TransitionGroup: g, TriggerOpTypes: _, VueElement: v, __esModule: y, assertNumber: b, callWithAsyncErrorHandling: x, callWithErrorHandling: ee, camelize: S, capitalize: C, cloneVNode: w, compatUtils: te, compile: ne, computed: T, createApp: re, createBlock: E, createCommentVNode: D, createElementBlock: O, createElementVNode: k, createHydrationRenderer: ie, createPropsRestProxy: ae, createRenderer: oe, createSSRApp: se, createSlots: ce, createStaticVNode: le, createTextVNode: A, createVNode: j, customRef: ue, defineAsyncComponent: de, defineComponent: fe, defineCustomElement: pe, defineEmits: me, defineExpose: he, defineModel: ge, defineOptions: _e, defineProps: ve, defineSSRCustomElement: ye, defineSlots: be, devtools: xe, effect: Se, effectScope: Ce, getCurrentInstance: we, getCurrentScope: Te, getCurrentWatcher: Ee, getTransitionRawChildren: De, guardReactiveProps: Oe, h: ke, handleError: Ae, hasInjectionContext: je, hydrate: Me, hydrateOnIdle: Ne, hydrateOnInteraction: Pe, hydrateOnMediaQuery: Fe, hydrateOnVisible: Ie, initCustomFormatter: Le, initDirectivesForSSR: Re, inject: ze, isMemoSame: Be, isProxy: Ve, isReactive: He, isReadonly: Ue, isRef: We, isRuntimeOnly: Ge, isShallow: Ke, isVNode: qe, markRaw: Je, mergeDefaults: Ye, mergeModels: Xe, mergeProps: Ze, nextTick: Qe, nodeOps: $e, normalizeClass: M, normalizeProps: et, normalizeStyle: tt, onActivated: nt, onBeforeMount: rt, onBeforeUnmount: it, onBeforeUpdate: at, onDeactivated: ot, onErrorCaptured: st, onMounted: N, onRenderTracked: ct, onRenderTriggered: lt, onScopeDispose: ut, onServerPrefetch: dt, onUnmounted: ft, onUpdated: pt, onWatcherCleanup: mt, openBlock: P, patchProp: ht, popScopeId: gt, provide: _t, proxyRefs: vt, pushScopeId: yt, queuePostFlushCb: bt, reactive: F, readonly: xt, ref: I, registerRuntimeCompiler: St, render: Ct, renderList: L, renderSlot: wt, resolveComponent: Tt, resolveDirective: Et, resolveDynamicComponent: Dt, resolveFilter: Ot, resolveTransitionHooks: kt, setBlockTracking: At, setDevtoolsHook: jt, setTransitionHooks: Mt, shallowReactive: Nt, shallowReadonly: Pt, shallowRef: Ft, ssrContextKey: It, ssrUtils: Lt, stop: Rt, toDisplayString: R, toHandlerKey: zt, toHandlers: Bt, toRaw: Vt, toRef: Ht, toRefs: Ut, toValue: Wt, transformVNodeArgs: Gt, triggerRef: Kt, unref: z, useAttrs: qt, useCssModule: Jt, useCssVars: Yt, useHost: Xt, useId: Zt, useModel: Qt, useSSRContext: $t, useShadowRoot: en, useSlots: tn, useTemplateRef: nn, useTransitionState: rn, vModelCheckbox: an, vModelDynamic: on, vModelRadio: sn, vModelSelect: B, vModelText: V, vShow: cn, version: ln, warn: un, watch: dn, watchEffect: fn, watchPostEffect: pn, watchSyncEffect: mn, withAsyncContext: hn, withCtx: gn, withDefaults: _n, withDirectives: H, withKeys: vn, withMemo: yn, withModifiers: U, withScopeId: bn } = window.Inventoros.Vue, W = F({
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
}), xn = () => document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || "");
async function Sn(e, t, n) {
	try {
		let r = xn(), i = await fetch(t, {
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
function G(e, t = {}) {
	let n = new URLSearchParams();
	Object.entries(t).forEach(([e, t]) => {
		t != null && t !== "" && n.set(e, t);
	});
	let r = n.toString();
	return Sn("GET", `${W.dataUrl}/${e}${r ? `?${r}` : ""}`);
}
function K(e, t = {}) {
	return Sn("POST", `${W.actionUrl}/${e}`, t);
}
async function Cn() {
	let e = await G("boot");
	return e.ok && (W.accounts = e.data.accounts, W.settings = e.data.settings, W.costCentres = e.data.cost_centres || [], W.can = e.data.can, W.today = e.data.today, W.ready = !0), e;
}
function q(e) {
	let t = Number(e || 0);
	try {
		return new Intl.NumberFormat(void 0, {
			style: "currency",
			currency: W.currency
		}).format(t);
	} catch {
		return t.toFixed(2);
	}
}
function J(e) {
	let t = Number(e || 0);
	return Math.abs(t) < .005 ? "" : new Intl.NumberFormat(void 0, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).format(t);
}
function Y(e) {
	return e ? `${e.code} ${e.name}` : "";
}
function X(e) {
	return W.accounts.filter((t) => t.is_active && e(t));
}
var wn = {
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
}, Z = (e) => wn[e] || e;
function Tn(e) {
	return `${(e || W.today).slice(0, 7)}-01`;
}
function Q(e, t) {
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
function En(e, t = { danger: !0 }) {
	let n = window.Inventoros?.dialogs;
	return n ? n.confirm(e, t) : Promise.resolve(window.confirm(e));
}
function Dn(e, t = "") {
	let n = window.Inventoros?.dialogs;
	return n ? n.prompt(e, {
		value: t,
		type: "number"
	}) : Promise.resolve(window.prompt(e, t));
}
// plugins/accounts/ui/src/views/Dashboard.vue
var On = {
	key: 0,
	class: "acc-message acc-message-bad"
}, kn = {
	key: 1,
	class: "acc-muted"
}, An = { class: "acc-tiles" }, jn = { class: "acc-tile" }, Mn = { class: "acc-tile" }, Nn = { class: "acc-tile" }, Pn = { class: "acc-tile" }, Fn = { class: "acc-tile" }, In = {
	class: "acc-two",
	style: { "margin-top": "16px" }
}, Ln = { class: "acc-card" }, Rn = { class: "acc-tiles" }, zn = { class: "acc-tile" }, Bn = { class: "acc-tile" }, Vn = { class: "acc-tile" }, Hn = {
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, Un = { class: "acc-card" }, Wn = {
	class: "acc-bars",
	role: "img",
	"aria-label": "Income and expenses for the last six months"
}, Gn = { class: "acc-bar-pair" }, Kn = ["title"], qn = ["title"], Jn = {
	class: "acc-card",
	style: { "margin-top": "16px" }
}, Yn = { class: "acc-head" }, Xn = { class: "acc-table-wrap" }, Zn = { class: "acc-table" }, Qn = { style: { "white-space": "nowrap" } }, $n = ["onClick"], er = { class: "acc-num" }, tr = { key: 0 }, nr = {
	__name: "Dashboard",
	emits: ["report", "go"],
	setup(e, { emit: t }) {
		let n = t, r = I(null), i = I(""), a = T(() => Math.max(1, ...(r.value?.trend || []).flatMap((e) => [e.income, e.expenses]))), o = (e) => `${Math.max(2, Math.round(Math.max(0, e) / a.value * 100))}%`;
		N(async () => {
			let e = await G("dashboard");
			e.ok ? r.value = e.data : i.value = e.error;
		});
		let c = () => ({
			from: Tn(),
			to: W.today
		});
		return (e, t) => (P(), O("div", null, [
			i.value ? (P(), O("p", On, R(i.value), 1)) : D("", !0),
			!r.value && !i.value ? (P(), O("p", kn, "Loading...")) : D("", !0),
			r.value ? (P(), O(s, { key: 2 }, [
				k("div", An, [
					k("div", jn, [t[4] ||= k("span", null, "Cash in hand", -1), k("strong", { class: M({ "acc-neg": r.value.cash < 0 }) }, R(z(q)(r.value.cash)), 3)]),
					k("div", Mn, [t[5] ||= k("span", null, "Bank balance", -1), k("strong", { class: M({ "acc-neg": r.value.bank < 0 }) }, R(z(q)(r.value.bank)), 3)]),
					k("div", Nn, [
						t[6] ||= k("span", null, "Customers owe you", -1),
						k("strong", null, R(z(q)(r.value.receivable)), 1),
						k("small", null, [k("button", {
							type: "button",
							class: "acc-link",
							onClick: t[0] ||= (e) => n("report", { name: "receivables" })
						}, " Who owes ")])
					]),
					k("div", Pn, [
						t[7] ||= k("span", null, "You owe suppliers", -1),
						k("strong", null, R(z(q)(r.value.payable)), 1),
						k("small", null, [k("button", {
							type: "button",
							class: "acc-link",
							onClick: t[1] ||= (e) => n("report", { name: "payables" })
						}, " Who to pay ")])
					]),
					k("div", Fn, [t[8] ||= k("span", null, "Stock value in the books", -1), k("strong", null, R(z(q)(r.value.inventory)), 1)])
				]),
				k("div", In, [k("section", Ln, [
					t[11] ||= k("h2", null, "This month", -1),
					k("div", Rn, [
						k("div", zn, [t[9] ||= k("span", null, "Income", -1), k("strong", null, R(z(q)(r.value.month.income)), 1)]),
						k("div", Bn, [t[10] ||= k("span", null, "Costs and expenses", -1), k("strong", null, R(z(q)(r.value.month.expenses)), 1)]),
						k("div", Vn, [k("span", null, R(r.value.month.profit < 0 ? "Loss" : "Profit"), 1), k("strong", { class: M(r.value.month.profit < 0 ? "acc-neg" : "acc-pos") }, R(z(q)(Math.abs(r.value.month.profit))), 3)])
					]),
					k("p", Hn, [A(" Year so far (from " + R(r.value.year.from) + "): income " + R(z(q)(r.value.year.income)) + ", " + R(r.value.year.profit < 0 ? "loss" : "profit") + " " + R(z(q)(Math.abs(r.value.year.profit))) + ". ", 1), k("button", {
						type: "button",
						class: "acc-link",
						onClick: t[2] ||= (e) => n("report", {
							name: "profit-loss",
							params: c()
						})
					}, " Profit and loss ")])
				]), k("section", Un, [
					t[12] ||= k("h2", null, "Last six months", -1),
					k("div", Wn, [(P(!0), O(s, null, L(r.value.trend, (e) => (P(), O("div", { key: e.month }, [k("div", Gn, [k("i", {
						style: tt({ height: o(e.income) }),
						title: `Income ${z(J)(e.income) || "0"}`
					}, null, 12, Kn), k("i", {
						style: tt({ height: o(e.expenses) }),
						title: `Expenses ${z(J)(e.expenses) || "0"}`
					}, null, 12, qn)]), k("small", null, R(e.month.slice(5)) + "/" + R(e.month.slice(2, 4)), 1)]))), 128))]),
					t[13] ||= k("p", {
						class: "acc-small acc-muted",
						style: { margin: "8px 0 0" }
					}, "Green is income, red is costs and expenses.", -1)
				])]),
				k("section", Jn, [k("div", Yn, [t[14] ||= k("h2", null, "Latest vouchers", -1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[3] ||= (e) => n("go", "vouchers")
				}, "All vouchers")]), k("div", Xn, [k("table", Zn, [k("tbody", null, [(P(!0), O(s, null, L(r.value.recent, (e) => (P(), O("tr", { key: e.id }, [
					k("td", Qn, R(e.date), 1),
					k("td", null, [k("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => z(W).openVoucher = e.id
					}, R(e.number), 9, $n)]),
					k("td", null, R(z(Z)(e.type)), 1),
					k("td", null, R(e.payee || e.narration), 1),
					k("td", er, R(z(J)(e.amount)), 1)
				]))), 128)), r.value.recent.length ? D("", !0) : (P(), O("tr", tr, [...t[15] ||= [k("td", { class: "acc-muted" }, " Nothing posted yet. Sales and purchases post themselves; use Settings to bring in records made before Accounts was switched on. ", -1)]]))])])])])
			], 64)) : D("", !0)
		]));
	}
}, rr = {
	class: "acc-row",
	style: {
		"flex-wrap": "nowrap",
		gap: "6px"
	}
}, ir = ["value"], ar = {
	class: "acc-picker",
	style: {
		flex: "1",
		"min-width": "0"
	}
}, or = ["placeholder"], sr = {
	key: 0,
	class: "acc-picker-list"
}, cr = ["onMousedown"], lr = {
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
		let n = e, r = t, i = I(n.modelValue?.type || n.types[0]), a = I(n.modelValue?.name || ""), o = I([]), c = I(!1), l = null;
		dn(() => n.modelValue, (e) => {
			a.value = e?.name || "", e?.type && (i.value = e.type);
		}), dn(() => n.types, (e) => {
			e.includes(i.value) || (i.value = e[0], p());
		});
		async function u() {
			let e = await G("parties", {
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
		return (t, n) => (P(), O("div", rr, [e.types.length > 1 ? H((P(), O("select", {
			key: 0,
			"onUpdate:modelValue": n[0] ||= (e) => i.value = e,
			class: "acc-select",
			style: {
				width: "110px",
				"flex-shrink": "0"
			},
			"aria-label": "Party type",
			onChange: m
		}, [(P(!0), O(s, null, L(e.types, (e) => (P(), O("option", {
			key: e,
			value: e
		}, R(e.charAt(0).toUpperCase() + e.slice(1)), 9, ir))), 128))], 544)), [[B, i.value]]) : D("", !0), k("div", ar, [H(k("input", {
			"onUpdate:modelValue": n[1] ||= (e) => a.value = e,
			type: "text",
			class: "acc-input",
			placeholder: e.placeholder,
			autocomplete: "off",
			onInput: d,
			onFocus: u,
			onBlur: h
		}, null, 40, or), [[V, a.value]]), c.value && o.value.length ? (P(), O("ul", sr, [(P(!0), O(s, null, L(o.value, (e) => (P(), O("li", { key: e.id }, [k("button", {
			type: "button",
			onMousedown: U((t) => f(e), ["prevent"])
		}, R(e.name), 41, cr)]))), 128))])) : D("", !0)])]));
	}
}, ur = { class: "acc-head" }, dr = { class: "acc-grid" }, fr = { class: "acc-field" }, pr = {
	key: 0,
	class: "acc-field"
}, mr = ["value"], hr = {
	key: 1,
	class: "acc-field"
}, gr = { class: "acc-field" }, _r = { class: "acc-field" }, vr = {
	key: 2,
	class: "acc-field"
}, yr = {
	class: "acc-table-wrap",
	style: { "margin-top": "16px" }
}, br = { class: "acc-table" }, xr = { style: { "min-width": "220px" } }, Sr = {
	key: 0,
	style: { "min-width": "160px" }
}, Cr = {
	key: 2,
	class: "acc-num",
	style: { width: "150px" }
}, wr = ["onUpdate:modelValue", "onChange"], Tr = ["value"], Er = ["onUpdate:modelValue"], Dr = { key: 0 }, Or = ["onUpdate:modelValue"], kr = ["value"], Ar = ["onUpdate:modelValue", "onInput"], jr = ["onUpdate:modelValue", "onInput"], Mr = { key: 2 }, Nr = ["onUpdate:modelValue"], Pr = ["onClick"], Fr = ["colspan"], Ir = { class: "acc-num" }, Lr = { class: "acc-num" }, Rr = {
	key: 1,
	class: "acc-num"
}, zr = {
	key: 0,
	class: "acc-small acc-neg"
}, Br = {
	key: 1,
	class: "acc-small acc-muted"
}, Vr = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, Hr = {
	key: 2,
	class: "acc-message acc-message-bad"
}, Ur = {
	class: "acc-row",
	style: { "margin-top": "16px" }
}, Wr = ["disabled"], Gr = {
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
		].includes(n.type)), u = T(() => (c.value ? c.value.label : Z(n.type)).toLowerCase()), d = T(() => n.type.startsWith("cash_") ? ["cash"] : n.type.startsWith("bank_") ? ["bank"] : ["cash", "bank"]), f = T(() => X((e) => d.value.includes(e.kind))), p = T(() => X((e) => n.type === "expense" ? e.type === "expense" : o.value || e.id !== g.moneyAccountId)), m = () => ({
			account_id: null,
			party: null,
			amount: "",
			debit: "",
			credit: "",
			memo: "",
			cost_centre_id: null
		}), h = T(() => W.costCentres.filter((e) => e.is_active)), g = F({
			date: W.today,
			narration: "",
			reference: "",
			payee: "",
			currency: "",
			rate: "",
			moneyAccountId: null,
			lines: [m(), m()]
		}), _ = I(""), v = I(!1);
		function y() {
			g.date = W.today, g.narration = "", g.reference = "", g.payee = "", g.currency = "", g.rate = "", g.moneyAccountId = f.value[0]?.id ?? null, g.lines = o.value ? [m(), m()] : [m()], c.value && (g.lines[0].account_id = W.accounts.find((e) => e.system_key === c.value.key)?.id ?? null), _.value = "";
		}
		dn(() => n.type, y, { immediate: !0 });
		let b = (e) => W.accounts.find((t) => t.id === e), x = (e) => i[b(e.account_id)?.kind] || null;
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
			return e.length === 3 && e !== String(W.currency).toUpperCase() ? e : "";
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
				_.value = `Enter how many ${W.currency} one ${w.value} is worth.`;
				return;
			}
			v.value = !0;
			let t = n.type;
			c.value && (t = `${b(g.moneyAccountId)?.kind === "bank" ? "bank" : "cash"}_${l.value ? "payment" : "receipt"}`);
			let i = await K("vouchers", {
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
		return (t, n) => (P(), O("form", {
			class: "acc-card",
			onSubmit: U(ie, ["prevent"])
		}, [
			k("div", ur, [k("h2", null, "New " + R(u.value), 1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small",
				onClick: n[0] ||= (e) => r("cancel")
			}, "Cancel")]),
			k("div", dr, [
				k("label", fr, [n[8] ||= k("span", null, "Date", -1), H(k("input", {
					"onUpdate:modelValue": n[1] ||= (e) => g.date = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, g.date]])]),
				o.value ? D("", !0) : (P(), O("label", pr, [k("span", null, R(l.value ? "Paid from" : "Received in"), 1), H(k("select", {
					"onUpdate:modelValue": n[2] ||= (e) => g.moneyAccountId = e,
					class: "acc-select",
					required: ""
				}, [(P(!0), O(s, null, L(f.value, (e) => (P(), O("option", {
					key: e.id,
					value: e.id
				}, R(z(Y)(e)), 9, mr))), 128))], 512), [[B, g.moneyAccountId]])])),
				o.value ? D("", !0) : (P(), O("label", hr, [k("span", null, R(l.value ? "Paid to" : "Received from"), 1), H(k("input", {
					"onUpdate:modelValue": n[3] ||= (e) => g.payee = e,
					type: "text",
					class: "acc-input",
					maxlength: "160"
				}, null, 512), [[V, g.payee]])])),
				k("label", gr, [n[9] ||= k("span", null, "Reference (cheque, bill or slip number)", -1), H(k("input", {
					"onUpdate:modelValue": n[4] ||= (e) => g.reference = e,
					type: "text",
					class: "acc-input",
					maxlength: "120"
				}, null, 512), [[V, g.reference]])]),
				k("label", _r, [k("span", null, "Currency (leave empty for " + R(z(W).currency) + ")", 1), H(k("input", {
					"onUpdate:modelValue": n[5] ||= (e) => g.currency = e,
					type: "text",
					class: "acc-input",
					maxlength: "3",
					placeholder: "USD",
					style: { "text-transform": "uppercase" }
				}, null, 512), [[V, g.currency]])]),
				w.value ? (P(), O("label", vr, [k("span", null, R(z(W).currency) + " for one " + R(w.value), 1), H(k("input", {
					"onUpdate:modelValue": n[6] ||= (e) => g.rate = e,
					type: "number",
					min: "0",
					step: "0.000001",
					class: "acc-input acc-num",
					required: ""
				}, null, 512), [[V, g.rate]])])) : D("", !0)
			]),
			k("div", yr, [k("table", br, [
				k("thead", null, [k("tr", null, [
					k("th", xr, R(e.type === "expense" ? "Expense head" : "Account"), 1),
					n[12] ||= k("th", { style: { "min-width": "220px" } }, "Party", -1),
					n[13] ||= k("th", { style: { "min-width": "160px" } }, "Note", -1),
					h.value.length ? (P(), O("th", Sr, "Cost centre")) : D("", !0),
					o.value ? (P(), O(s, { key: 1 }, [n[10] ||= k("th", {
						class: "acc-num",
						style: { width: "130px" }
					}, "Debit", -1), n[11] ||= k("th", {
						class: "acc-num",
						style: { width: "130px" }
					}, "Credit", -1)], 64)) : (P(), O("th", Cr, "Amount")),
					n[14] ||= k("th", { style: { width: "40px" } }, null, -1)
				])]),
				k("tbody", null, [(P(!0), O(s, null, L(g.lines, (e, t) => (P(), O("tr", { key: t }, [
					k("td", null, [H(k("select", {
						"onUpdate:modelValue": (t) => e.account_id = t,
						class: "acc-select",
						"aria-label": "Account",
						onChange: (t) => ee(e)
					}, [n[15] ||= k("option", { value: null }, "Choose...", -1), (P(!0), O(s, null, L(p.value, (e) => (P(), O("option", {
						key: e.id,
						value: e.id
					}, R(z(Y)(e)), 9, Tr))), 128))], 40, wr), [[B, e.account_id]])]),
					k("td", null, [x(e) ? (P(), E(lr, {
						key: 0,
						modelValue: e.party,
						"onUpdate:modelValue": (t) => e.party = t,
						types: x(e)
					}, null, 8, [
						"modelValue",
						"onUpdate:modelValue",
						"types"
					])) : D("", !0)]),
					k("td", null, [H(k("input", {
						"onUpdate:modelValue": (t) => e.memo = t,
						type: "text",
						class: "acc-input",
						maxlength: "255",
						"aria-label": "Note"
					}, null, 8, Er), [[V, e.memo]])]),
					h.value.length ? (P(), O("td", Dr, [H(k("select", {
						"onUpdate:modelValue": (t) => e.cost_centre_id = t,
						class: "acc-select",
						"aria-label": "Cost centre"
					}, [n[16] ||= k("option", { value: null }, "None", -1), (P(!0), O(s, null, L(h.value, (e) => (P(), O("option", {
						key: e.id,
						value: e.id
					}, R(e.code) + " " + R(e.name), 9, kr))), 128))], 8, Or), [[B, e.cost_centre_id]])])) : D("", !0),
					o.value ? (P(), O(s, { key: 1 }, [k("td", null, [H(k("input", {
						"onUpdate:modelValue": (t) => e.debit = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Debit",
						onInput: (t) => e.debit && (e.credit = "")
					}, null, 40, Ar), [[V, e.debit]])]), k("td", null, [H(k("input", {
						"onUpdate:modelValue": (t) => e.credit = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Credit",
						onInput: (t) => e.credit && (e.debit = "")
					}, null, 40, jr), [[V, e.credit]])])], 64)) : (P(), O("td", Mr, [H(k("input", {
						"onUpdate:modelValue": (t) => e.amount = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Amount"
					}, null, 8, Nr), [[V, e.amount]])])),
					k("td", null, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						"aria-label": "Remove line",
						onClick: (e) => ne(t)
					}, " × ", 8, Pr)])
				]))), 128))]),
				k("tfoot", null, [k("tr", null, [
					k("td", { colspan: h.value.length ? 4 : 3 }, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: te
					}, "Add line")], 8, Fr),
					o.value ? (P(), O(s, { key: 0 }, [k("td", Ir, R(z(J)(C.value.debit) || "0.00"), 1), k("td", Lr, R(z(J)(C.value.credit) || "0.00"), 1)], 64)) : (P(), O("td", Rr, R(z(J)(C.value.debit) || "0.00"), 1)),
					n[17] ||= k("td", null, null, -1)
				])])
			])]),
			o.value && C.value.difference !== 0 ? (P(), O("p", zr, " Out of balance by " + R(z(J)(Math.abs(C.value.difference))), 1)) : D("", !0),
			w.value && Number(g.rate) > 0 ? (P(), O("p", Br, " Amounts are in " + R(w.value) + ". In the books: " + R(z(J)(C.value.debit * Number(g.rate)) || "0.00") + " " + R(z(W).currency) + ". ", 1)) : D("", !0),
			k("label", Vr, [n[18] ||= k("span", null, "Narration", -1), H(k("input", {
				"onUpdate:modelValue": n[7] ||= (e) => g.narration = e,
				type: "text",
				class: "acc-input",
				maxlength: "1000"
			}, null, 512), [[V, g.narration]])]),
			_.value ? (P(), O("p", Hr, R(_.value), 1)) : D("", !0),
			k("div", Ur, [k("button", {
				type: "submit",
				class: "acc-btn acc-btn-primary",
				disabled: v.value
			}, R(v.value ? "Saving..." : "Post voucher"), 9, Wr)])
		], 32));
	}
}, Kr = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, qr = ["onClick"], Jr = {
	key: 2,
	class: "acc-message acc-message-ok"
}, Yr = { class: "acc-card" }, Xr = { class: "acc-head" }, Zr = {
	key: 0,
	class: "acc-field",
	style: { width: "180px" }
}, Qr = ["value"], $r = {
	class: "acc-field",
	style: { width: "150px" }
}, ei = {
	class: "acc-field",
	style: { width: "150px" }
}, ti = {
	class: "acc-field",
	style: { width: "130px" }
}, ni = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "160px"
	}
}, ri = {
	key: 0,
	class: "acc-message acc-message-bad"
}, ii = { class: "acc-table-wrap" }, ai = { style: { "white-space": "nowrap" } }, oi = ["onClick"], si = { class: "acc-num" }, ci = { key: 0 }, li = {
	colspan: "7",
	class: "acc-muted"
}, ui = {
	key: 1,
	class: "acc-row acc-noprint",
	style: { "margin-top": "12px" }
}, di = ["disabled"], fi = { class: "acc-muted" }, pi = ["disabled"], mi = {
	__name: "Vouchers",
	props: { preset: {
		type: String,
		default: ""
	} },
	setup(e) {
		let t = e, n = F({
			type: t.preset,
			from: "",
			to: "",
			q: "",
			status: ""
		}), r = F({
			rows: [],
			total: 0,
			page: 1,
			per_page: 50
		}), i = I(!1), a = I(""), o = I(""), c = I(""), l = I(null), u = T(() => W.can.post ? t.preset ? [t.preset] : [
			"customer_receipt",
			"supplier_payment",
			"journal",
			"cash_payment",
			"cash_receipt",
			"bank_payment",
			"bank_receipt",
			"expense",
			...W.can.manage ? ["opening"] : []
		] : []), d = {
			customer_receipt: "Customer receipt",
			supplier_payment: "Supplier payment"
		}, f = (e) => (d[e] || Z(e)).toLowerCase(), p = T(() => Math.max(1, Math.ceil(r.total / r.per_page)));
		async function m(e = 1) {
			i.value = !0;
			let t = await G("vouchers", {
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
		return N(() => m(1)), dn(() => W.voucherChanged, () => m(r.page)), (t, d) => (P(), O("div", null, [
			u.value.length && !o.value ? (P(), O("div", Kr, [(P(!0), O(s, null, L(u.value, (e) => (P(), O("button", {
				key: e,
				type: "button",
				class: M(["acc-btn", { "acc-btn-primary": u.value.length === 1 }]),
				onClick: (t) => {
					o.value = e, c.value = "";
				}
			}, " New " + R(f(e)), 11, qr))), 128))])) : D("", !0),
			o.value ? (P(), E(Gr, {
				key: 1,
				type: o.value,
				onSaved: h,
				onCancel: d[0] ||= (e) => o.value = ""
			}, null, 8, ["type"])) : D("", !0),
			c.value ? (P(), O("p", Jr, R(c.value), 1)) : D("", !0),
			k("section", Yr, [
				k("div", Xr, [k("h2", null, R(e.preset === "expense" ? "Expenses" : "Vouchers"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small acc-noprint",
					onClick: d[1] ||= (e) => z(Q)(l.value, "vouchers")
				}, " Export CSV ")]),
				k("form", {
					class: "acc-row acc-noprint",
					style: { "margin-bottom": "12px" },
					onSubmit: d[7] ||= U((e) => m(1), ["prevent"])
				}, [
					e.preset ? D("", !0) : (P(), O("label", Zr, [d[11] ||= k("span", null, "Type", -1), H(k("select", {
						"onUpdate:modelValue": d[2] ||= (e) => n.type = e,
						class: "acc-select"
					}, [d[10] ||= k("option", { value: "" }, "All types", -1), (P(!0), O(s, null, L(z(wn), (e, t) => (P(), O("option", {
						key: t,
						value: t
					}, R(e), 9, Qr))), 128))], 512), [[B, n.type]])])),
					k("label", $r, [d[12] ||= k("span", null, "From", -1), H(k("input", {
						"onUpdate:modelValue": d[3] ||= (e) => n.from = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, n.from]])]),
					k("label", ei, [d[13] ||= k("span", null, "To", -1), H(k("input", {
						"onUpdate:modelValue": d[4] ||= (e) => n.to = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, n.to]])]),
					k("label", ti, [d[15] ||= k("span", null, "Status", -1), H(k("select", {
						"onUpdate:modelValue": d[5] ||= (e) => n.status = e,
						class: "acc-select"
					}, [...d[14] ||= [
						k("option", { value: "" }, "All", -1),
						k("option", { value: "posted" }, "Posted", -1),
						k("option", { value: "void" }, "Void", -1)
					]], 512), [[B, n.status]])]),
					k("label", ni, [d[16] ||= k("span", null, "Search", -1), H(k("input", {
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
				a.value ? (P(), O("p", ri, R(a.value), 1)) : D("", !0),
				k("div", ii, [k("table", {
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
				])], -1), k("tbody", null, [(P(!0), O(s, null, L(r.rows, (e) => (P(), O("tr", { key: e.id }, [
					k("td", ai, R(e.date), 1),
					k("td", null, [k("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => z(W).openVoucher = e.id
					}, R(e.number), 9, oi)]),
					k("td", null, R(z(Z)(e.type)), 1),
					k("td", null, R(e.payee), 1),
					k("td", null, R(e.narration), 1),
					k("td", si, R(z(J)(e.amount)), 1),
					k("td", null, [k("span", { class: M(["acc-badge", { "acc-badge-void": e.status === "void" }]) }, R(e.status === "void" ? "Void" : "Posted"), 3)])
				]))), 128)), r.rows.length ? D("", !0) : (P(), O("tr", ci, [k("td", li, R(i.value ? "Loading..." : "No vouchers match."), 1)]))])], 512)]),
				p.value > 1 ? (P(), O("div", ui, [
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						disabled: r.page <= 1,
						onClick: d[8] ||= (e) => m(r.page - 1)
					}, " Previous ", 8, di),
					k("span", fi, "Page " + R(r.page) + " of " + R(p.value) + " (" + R(r.total) + " vouchers)", 1),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						disabled: r.page >= p.value,
						onClick: d[9] ||= (e) => m(r.page + 1)
					}, " Next ", 8, pi)
				])) : D("", !0)
			])
		]));
	}
}, hi = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, gi = { class: "acc-head" }, _i = { class: "acc-grid" }, vi = { class: "acc-field" }, yi = { class: "acc-field" }, bi = { class: "acc-field" }, xi = ["disabled"], Si = ["value"], Ci = {
	key: 0,
	class: "acc-field"
}, wi = ["value"], Ti = {
	key: 0,
	class: "acc-grid",
	style: { "margin-top": "12px" }
}, Ei = { class: "acc-field" }, Di = { class: "acc-field" }, Oi = { class: "acc-field" }, ki = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, Ai = {
	key: 1,
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center",
		"margin-top": "12px"
	}
}, ji = {
	key: 2,
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, Mi = {
	key: 3,
	class: "acc-message acc-message-bad"
}, Ni = {
	class: "acc-row",
	style: { "margin-top": "16px" }
}, Pi = {
	key: 2,
	class: "acc-message acc-message-ok"
}, Fi = { class: "acc-card" }, Ii = { class: "acc-head" }, Li = { class: "acc-table-wrap" }, Ri = { class: "acc-group" }, zi = { colspan: "5" }, Bi = ["onClick"], Vi = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, Hi = { class: "acc-muted" }, Ui = { class: "acc-noprint" }, Wi = ["onClick"], Gi = {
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
		}, a = I(null), o = I(""), c = I(""), l = I(null), u = F({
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
			accounts: W.accounts.filter((t) => t.type === e.name)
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
			let e = W.accounts.map((e) => Number(e.code)).filter((e) => e >= 1010 && e < 1100);
			u.type = "asset", u.kind = "bank", u.code = String(e.length ? Math.max(...e) + 1 : 1010);
		}
		async function h() {
			let e = await K(u.id ? `accounts/${u.id}` : "accounts", {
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
			e.ok ? (W.accounts = e.data.accounts, a.value = null, c.value = "Saved.") : o.value = e.error;
		}
		async function g() {
			if (!await En(`Delete account ${u.code} ${u.name}?`)) return;
			let e = await K(`accounts/${u.id}/delete`);
			e.ok ? (W.accounts = e.data.accounts, a.value = null, c.value = "Deleted.") : o.value = e.error;
		}
		let _ = (e) => n("report", {
			name: "ledger",
			params: { account_id: e.id }
		});
		return Cn(), (e, t) => (P(), O("div", null, [
			z(W).can.manage && !a.value ? (P(), O("div", hi, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: t[0] ||= (e) => p()
			}, "New account"), k("button", {
				type: "button",
				class: "acc-btn",
				onClick: m
			}, "New bank account")])) : D("", !0),
			a.value ? (P(), O("form", {
				key: 1,
				class: "acc-card",
				onSubmit: U(h, ["prevent"])
			}, [
				k("div", gi, [k("h2", null, R(u.id ? "Edit account" : "New account"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[1] ||= (e) => a.value = null
				}, "Cancel")]),
				k("div", _i, [
					k("label", vi, [t[13] ||= k("span", null, "Code", -1), H(k("input", {
						"onUpdate:modelValue": t[2] ||= (e) => u.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "20",
						required: ""
					}, null, 512), [[V, u.code]])]),
					k("label", yi, [t[14] ||= k("span", null, "Name", -1), H(k("input", {
						"onUpdate:modelValue": t[3] ||= (e) => u.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[V, u.name]])]),
					k("label", bi, [t[15] ||= k("span", null, "Type", -1), H(k("select", {
						"onUpdate:modelValue": t[4] ||= (e) => u.type = e,
						class: "acc-select",
						disabled: u.system,
						onChange: t[5] ||= (e) => u.kind = ""
					}, [(P(), O(s, null, L(r, (e) => k("option", {
						key: e.name,
						value: e.name
					}, R(e.label), 9, Si)), 64))], 40, xi), [[B, u.type]])]),
					i[u.type] && !u.system ? (P(), O("label", Ci, [t[16] ||= k("span", null, "Used as", -1), H(k("select", {
						"onUpdate:modelValue": t[6] ||= (e) => u.kind = e,
						class: "acc-select"
					}, [(P(!0), O(s, null, L(i[u.type], ([e, t]) => (P(), O("option", {
						key: e,
						value: e
					}, R(t), 9, wi))), 128))], 512), [[B, u.kind]])])) : D("", !0)
				]),
				u.kind === "bank" ? (P(), O("div", Ti, [
					k("label", Ei, [t[17] ||= k("span", null, "Bank name", -1), H(k("input", {
						"onUpdate:modelValue": t[7] ||= (e) => u.bank_name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, u.bank_name]])]),
					k("label", Di, [t[18] ||= k("span", null, "Account number or IBAN", -1), H(k("input", {
						"onUpdate:modelValue": t[8] ||= (e) => u.account_number = e,
						type: "text",
						class: "acc-input",
						maxlength: "60"
					}, null, 512), [[V, u.account_number]])]),
					k("label", Oi, [t[19] ||= k("span", null, "Branch", -1), H(k("input", {
						"onUpdate:modelValue": t[9] ||= (e) => u.branch = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, u.branch]])])
				])) : D("", !0),
				k("label", ki, [t[20] ||= k("span", null, "Notes", -1), H(k("input", {
					"onUpdate:modelValue": t[10] ||= (e) => u.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, u.notes]])]),
				u.id && !u.system ? (P(), O("label", Ai, [H(k("input", {
					"onUpdate:modelValue": t[11] ||= (e) => u.is_active = e,
					type: "checkbox"
				}, null, 512), [[an, u.is_active]]), t[21] ||= k("span", null, "Active (can be used on new vouchers)", -1)])) : D("", !0),
				u.system ? (P(), O("p", ji, " Automatic postings use this account, so its type cannot change and it cannot be deleted. ")) : D("", !0),
				o.value ? (P(), O("p", Mi, R(o.value), 1)) : D("", !0),
				k("div", Ni, [t[22] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Save", -1), u.id && !u.system ? (P(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-danger",
					onClick: g
				}, " Delete ")) : D("", !0)])
			], 32)) : D("", !0),
			c.value ? (P(), O("p", Pi, R(c.value), 1)) : D("", !0),
			k("section", Fi, [k("div", Ii, [t[23] ||= k("h2", null, "Chart of accounts", -1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: t[12] ||= (e) => z(Q)(l.value, "chart-of-accounts")
			}, " Export CSV ")]), k("div", Li, [k("table", {
				ref_key: "table",
				ref: l,
				class: "acc-table"
			}, [t[24] ||= k("thead", null, [k("tr", null, [
				k("th", null, "Code"),
				k("th", null, "Account"),
				k("th", null, "Details"),
				k("th", { class: "acc-num" }, "Balance"),
				k("th", { class: "acc-noprint" })
			])], -1), k("tbody", null, [(P(!0), O(s, null, L(d.value, (e) => (P(), O(s, { key: e.name }, [k("tr", Ri, [k("td", zi, R(e.label), 1)]), (P(!0), O(s, null, L(e.accounts, (e) => (P(), O("tr", { key: e.id }, [
				k("td", null, R(e.code), 1),
				k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => _(e)
				}, R(e.name), 9, Bi), e.is_active ? D("", !0) : (P(), O("span", Vi, "Inactive"))]),
				k("td", Hi, R([
					e.bank_name,
					e.account_number,
					e.branch,
					e.notes
				].filter(Boolean).join(" · ")), 1),
				k("td", { class: M(["acc-num", { "acc-neg": f(e) < 0 }]) }, R(z(J)(f(e)) || "0.00"), 3),
				k("td", Ui, [z(W).can.manage ? (P(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: (t) => p(e)
				}, " Edit ", 8, Wi)) : D("", !0)])
			]))), 128))], 64))), 128))])], 512)])])
		]));
	}
}, Ki = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, qi = { class: "acc-head" }, Ji = { class: "acc-grid" }, Yi = { class: "acc-field" }, Xi = { class: "acc-field" }, Zi = { class: "acc-field" }, Qi = ["value"], $i = { class: "acc-field" }, ea = ["value"], ta = { class: "acc-field" }, na = { class: "acc-field" }, ra = { class: "acc-field" }, ia = { class: "acc-field" }, aa = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, oa = {
	key: 0,
	class: "acc-message acc-message-bad"
}, sa = { class: "acc-head" }, ca = { class: "acc-row" }, la = {
	class: "acc-field",
	style: { width: "180px" }
}, ua = {
	key: 0,
	class: "acc-message acc-message-bad"
}, da = { class: "acc-head" }, fa = { class: "acc-grid" }, pa = { class: "acc-field" }, ma = { class: "acc-field" }, ha = { class: "acc-field" }, ga = ["value"], _a = {
	key: 0,
	class: "acc-message acc-message-bad"
}, va = {
	key: 4,
	class: "acc-message acc-message-ok"
}, ya = {
	key: 5,
	class: "acc-message acc-message-bad"
}, ba = { class: "acc-card" }, xa = { class: "acc-head" }, Sa = { class: "acc-table-wrap" }, Ca = {
	key: 0,
	class: "acc-muted acc-small"
}, wa = { style: { "white-space": "nowrap" } }, Ta = { class: "acc-num" }, Ea = { class: "acc-num" }, Da = { class: "acc-num" }, Oa = { class: "acc-num" }, ka = { class: "acc-noprint" }, Aa = ["onClick"], ja = { key: 0 }, Ma = { key: 0 }, Na = { class: "acc-num" }, Pa = { class: "acc-num" }, Fa = { class: "acc-num" }, Ia = {
	__name: "Assets",
	setup(e) {
		let t = I([]), n = I(""), r = I(""), i = I(""), a = I(null), o = T(() => X((e) => e.kind === "fixed_asset")), c = T(() => X((e) => [
			"cash",
			"bank",
			"payable"
		].includes(e.kind) || e.system_key === "opening" || e.system_key === "capital")), l = T(() => X((e) => ["cash", "bank"].includes(e.kind))), u = F({
			name: "",
			code: "",
			account_id: null,
			paid_from_account_id: null,
			purchased_on: W.today,
			cost: "",
			salvage: "",
			life_months: 60,
			notes: ""
		}), d = F({ through: W.today }), f = F({
			id: null,
			name: "",
			date: W.today,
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
			let e = await G("assets");
			e.ok ? t.value = e.data : n.value = e.error;
		}
		function h(e) {
			i.value = e, n.value = "", r.value = "", e === "new" && Object.assign(u, {
				name: "",
				code: "",
				account_id: o.value[0]?.id ?? null,
				paid_from_account_id: c.value[0]?.id ?? null,
				purchased_on: W.today,
				cost: "",
				salvage: "",
				life_months: 60,
				notes: ""
			});
		}
		async function g() {
			let e = await K("assets", {
				...u,
				salvage: u.salvage || 0,
				code: u.code || null,
				notes: u.notes || null
			});
			e.ok ? (t.value = e.data.assets, i.value = "", r.value = "Asset recorded and its voucher posted.") : n.value = e.error;
		}
		async function _() {
			let e = await K("depreciation", { through: d.through });
			e.ok ? (t.value = e.data.assets_list, i.value = "", r.value = e.data.posted ? `Depreciation of ${q(e.data.amount)} posted for ${e.data.assets} asset(s).` : "Nothing to depreciate up to that date.") : n.value = e.error;
		}
		function v(e) {
			h("dispose"), Object.assign(f, {
				id: e.id,
				name: e.name,
				date: W.today,
				amount: "",
				account_id: l.value[0]?.id ?? null
			});
		}
		async function y() {
			let e = await K(`assets/${f.id}/dispose`, {
				date: f.date,
				amount: f.amount || 0,
				account_id: f.account_id
			});
			e.ok ? (t.value = e.data.assets, i.value = "", r.value = "Asset disposed and its voucher posted.") : n.value = e.error;
		}
		return N(m), (e, m) => (P(), O("div", null, [
			z(W).can.post && !i.value ? (P(), O("div", Ki, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: m[0] ||= (e) => h("new")
			}, "New asset"), k("button", {
				type: "button",
				class: "acc-btn",
				onClick: m[1] ||= (e) => h("depreciate")
			}, "Run depreciation")])) : D("", !0),
			i.value === "new" ? (P(), O("form", {
				key: 1,
				class: "acc-card",
				onSubmit: U(g, ["prevent"])
			}, [
				k("div", qi, [m[19] ||= k("h2", null, "New asset", -1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[2] ||= (e) => i.value = ""
				}, "Cancel")]),
				k("div", Ji, [
					k("label", Yi, [m[20] ||= k("span", null, "Name", -1), H(k("input", {
						"onUpdate:modelValue": m[3] ||= (e) => u.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "160",
						required: ""
					}, null, 512), [[V, u.name]])]),
					k("label", Xi, [m[21] ||= k("span", null, "Tag or serial number", -1), H(k("input", {
						"onUpdate:modelValue": m[4] ||= (e) => u.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, u.code]])]),
					k("label", Zi, [m[22] ||= k("span", null, "Asset account", -1), H(k("select", {
						"onUpdate:modelValue": m[5] ||= (e) => u.account_id = e,
						class: "acc-select",
						required: ""
					}, [(P(!0), O(s, null, L(o.value, (e) => (P(), O("option", {
						key: e.id,
						value: e.id
					}, R(z(Y)(e)), 9, Qi))), 128))], 512), [[B, u.account_id]])]),
					k("label", $i, [m[23] ||= k("span", null, "Paid from", -1), H(k("select", {
						"onUpdate:modelValue": m[6] ||= (e) => u.paid_from_account_id = e,
						class: "acc-select",
						required: ""
					}, [(P(!0), O(s, null, L(c.value, (e) => (P(), O("option", {
						key: e.id,
						value: e.id
					}, R(z(Y)(e)), 9, ea))), 128))], 512), [[B, u.paid_from_account_id]])]),
					k("label", ta, [m[24] ||= k("span", null, "Bought on", -1), H(k("input", {
						"onUpdate:modelValue": m[7] ||= (e) => u.purchased_on = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, u.purchased_on]])]),
					k("label", na, [m[25] ||= k("span", null, "Cost", -1), H(k("input", {
						"onUpdate:modelValue": m[8] ||= (e) => u.cost = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, u.cost]])]),
					k("label", ra, [m[26] ||= k("span", null, "Resale value at end of life", -1), H(k("input", {
						"onUpdate:modelValue": m[9] ||= (e) => u.salvage = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, u.salvage]])]),
					k("label", ia, [m[27] ||= k("span", null, "Useful life (months)", -1), H(k("input", {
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
				k("label", aa, [m[28] ||= k("span", null, "Notes", -1), H(k("input", {
					"onUpdate:modelValue": m[11] ||= (e) => u.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, u.notes]])]),
				m[29] ||= k("p", {
					class: "acc-small acc-muted",
					style: { margin: "12px 0 0" }
				}, " For an asset you already owned before using Accounts, choose Opening balance equity under \"Paid from\". ", -1),
				n.value ? (P(), O("p", oa, R(n.value), 1)) : D("", !0),
				m[30] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Save asset", -1)
			], 32)) : D("", !0),
			i.value === "depreciate" ? (P(), O("form", {
				key: 2,
				class: "acc-card",
				onSubmit: U(_, ["prevent"])
			}, [
				k("div", sa, [m[31] ||= k("h2", null, "Run depreciation", -1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[12] ||= (e) => i.value = ""
				}, "Cancel")]),
				m[34] ||= k("p", {
					class: "acc-muted",
					style: { margin: "0 0 12px" }
				}, " Posts one voucher for every full month each active asset has been owned and not yet depreciated, spread evenly over its useful life. ", -1),
				k("div", ca, [k("label", la, [m[32] ||= k("span", null, "Up to", -1), H(k("input", {
					"onUpdate:modelValue": m[13] ||= (e) => d.through = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, d.through]])]), m[33] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Post depreciation", -1)]),
				n.value ? (P(), O("p", ua, R(n.value), 1)) : D("", !0)
			], 32)) : D("", !0),
			i.value === "dispose" ? (P(), O("form", {
				key: 3,
				class: "acc-card",
				onSubmit: U(y, ["prevent"])
			}, [
				k("div", da, [k("h2", null, "Dispose of " + R(f.name), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[14] ||= (e) => i.value = ""
				}, "Cancel")]),
				k("div", fa, [
					k("label", pa, [m[35] ||= k("span", null, "Date", -1), H(k("input", {
						"onUpdate:modelValue": m[15] ||= (e) => f.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, f.date]])]),
					k("label", ma, [m[36] ||= k("span", null, "Sold for (0 if scrapped)", -1), H(k("input", {
						"onUpdate:modelValue": m[16] ||= (e) => f.amount = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, f.amount]])]),
					k("label", ha, [m[37] ||= k("span", null, "Money received in", -1), H(k("select", {
						"onUpdate:modelValue": m[17] ||= (e) => f.account_id = e,
						class: "acc-select"
					}, [(P(!0), O(s, null, L(l.value, (e) => (P(), O("option", {
						key: e.id,
						value: e.id
					}, R(z(Y)(e)), 9, ga))), 128))], 512), [[B, f.account_id]])])
				]),
				n.value ? (P(), O("p", _a, R(n.value), 1)) : D("", !0),
				m[38] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-danger",
					style: { "margin-top": "16px" }
				}, "Dispose of asset", -1)
			], 32)) : D("", !0),
			r.value ? (P(), O("p", va, R(r.value), 1)) : D("", !0),
			n.value && !i.value ? (P(), O("p", ya, R(n.value), 1)) : D("", !0),
			k("section", ba, [k("div", xa, [m[39] ||= k("h2", null, "Asset register", -1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: m[18] ||= (e) => z(Q)(a.value, "assets")
			}, "Export CSV")]), k("div", Sa, [k("table", {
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
				k("tbody", null, [(P(!0), O(s, null, L(t.value, (e) => (P(), O("tr", { key: e.id }, [
					k("td", null, [A(R(e.name) + " ", 1), e.code ? (P(), O("span", Ca, "(" + R(e.code) + ")", 1)) : D("", !0)]),
					k("td", null, R(e.account), 1),
					k("td", wa, R(e.purchased_on), 1),
					k("td", Ta, R(e.life_months) + " mo", 1),
					k("td", Ea, R(z(J)(e.cost)), 1),
					k("td", Da, R(z(J)(e.depreciated)), 1),
					k("td", Oa, R(e.status === "active" ? z(J)(e.book_value) : ""), 1),
					k("td", null, [k("span", { class: M(["acc-badge", { "acc-badge-void": e.status !== "active" }]) }, R(e.status === "active" ? "In use" : `Disposed ${e.disposed_on}`), 3)]),
					k("td", ka, [z(W).can.post && e.status === "active" ? (P(), O("button", {
						key: 0,
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => v(e)
					}, " Dispose ", 8, Aa)) : D("", !0)])
				]))), 128)), t.value.length ? D("", !0) : (P(), O("tr", ja, [...m[40] ||= [k("td", {
					colspan: "9",
					class: "acc-muted"
				}, "No assets recorded yet.", -1)]]))]),
				t.value.length ? (P(), O("tfoot", Ma, [k("tr", null, [
					m[41] ||= k("td", { colspan: "4" }, "In use", -1),
					k("td", Na, R(z(J)(p.value.cost)), 1),
					k("td", Pa, R(z(J)(p.value.depreciated)), 1),
					k("td", Fa, R(z(J)(p.value.book)), 1),
					m[42] ||= k("td", { colspan: "2" }, null, -1)
				])])) : D("", !0)
			], 512)])])
		]));
	}
}, La = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Ra = { class: "acc-head" }, za = { class: "acc-grid" }, Ba = { class: "acc-field" }, Va = { class: "acc-field" }, Ha = { class: "acc-field" }, Ua = { class: "acc-field" }, Wa = { class: "acc-field" }, Ga = { class: "acc-field" }, Ka = { class: "acc-field" }, qa = { class: "acc-field" }, Ja = { class: "acc-field" }, Ya = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, Xa = {
	key: 0,
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center",
		"margin-top": "12px"
	}
}, Za = {
	key: 1,
	class: "acc-message acc-message-bad"
}, Qa = { class: "acc-head" }, $a = { class: "acc-grid" }, eo = { class: "acc-field" }, to = { class: "acc-field" }, no = { class: "acc-field" }, ro = { class: "acc-field" }, io = { class: "acc-field" }, ao = ["value"], oo = {
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, so = {
	key: 0,
	class: "acc-message acc-message-bad"
}, co = { class: "acc-head" }, lo = { class: "acc-grid" }, uo = { class: "acc-field" }, fo = { class: "acc-field" }, po = { class: "acc-field" }, mo = ["value"], ho = {
	key: 0,
	class: "acc-message acc-message-bad"
}, go = {
	key: 4,
	class: "acc-message acc-message-ok"
}, _o = {
	key: 5,
	class: "acc-message acc-message-bad"
}, vo = { class: "acc-card" }, yo = { class: "acc-head" }, bo = { class: "acc-table-wrap" }, xo = ["onClick"], So = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, Co = { style: { "white-space": "nowrap" } }, wo = { class: "acc-num" }, To = { class: "acc-num" }, Eo = { class: "acc-noprint" }, Do = {
	key: 0,
	class: "acc-row",
	style: {
		gap: "6px",
		"flex-wrap": "nowrap"
	}
}, Oo = ["onClick"], ko = ["onClick"], Ao = ["onClick"], jo = { key: 0 }, Mo = {
	__name: "Employees",
	emits: ["report"],
	setup(e, { emit: t }) {
		let n = t, r = I([]), i = I(""), a = I(""), o = I(""), c = I(null), l = T(() => X((e) => ["cash", "bank"].includes(e.kind))), u = T(() => W.accounts.find((e) => e.system_key === "advances")), d = F({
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
		}), f = F({
			employee_id: null,
			name: "",
			month: W.today.slice(0, 7),
			date: W.today,
			amount: "",
			deduct_advance: "",
			account_id: null,
			advance: 0
		}), p = F({
			employee_id: null,
			name: "",
			date: W.today,
			amount: "",
			account_id: null
		});
		async function m() {
			let e = await G("employees");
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
			let e = await K(d.id ? `employees/${d.id}` : "employees", {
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
				month: W.today.slice(0, 7),
				date: W.today,
				amount: e.salary || "",
				deduct_advance: e.advance > 0 ? Math.min(e.advance, e.salary) : "",
				account_id: l.value[0]?.id ?? null,
				advance: e.advance
			});
		}
		async function y() {
			let e = await K("salary", {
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
				date: W.today,
				amount: "",
				account_id: l.value[0]?.id ?? null
			});
		}
		async function x() {
			let e = W.accounts.find((e) => e.id === p.account_id), t = Number(p.amount);
			if (!e || !u.value || !(t > 0)) {
				i.value = "Enter an amount and choose the account it is paid from.";
				return;
			}
			let n = await K("vouchers", {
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
		return N(m), (e, t) => (P(), O("div", null, [
			z(W).can.post && !o.value ? (P(), O("div", La, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: t[0] ||= (e) => g()
			}, "New employee")])) : D("", !0),
			o.value === "form" ? (P(), O("form", {
				key: 1,
				class: "acc-card",
				onSubmit: U(_, ["prevent"])
			}, [
				k("div", Ra, [k("h2", null, R(d.id ? "Edit employee" : "New employee"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[1] ||= (e) => o.value = ""
				}, "Cancel")]),
				k("div", za, [
					k("label", Ba, [t[24] ||= k("span", null, "Name", -1), H(k("input", {
						"onUpdate:modelValue": t[2] ||= (e) => d.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "160",
						required: ""
					}, null, 512), [[V, d.name]])]),
					k("label", Va, [t[25] ||= k("span", null, "Employee number", -1), H(k("input", {
						"onUpdate:modelValue": t[3] ||= (e) => d.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, d.code]])]),
					k("label", Ha, [t[26] ||= k("span", null, "Job title", -1), H(k("input", {
						"onUpdate:modelValue": t[4] ||= (e) => d.designation = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, d.designation]])]),
					k("label", Ua, [t[27] ||= k("span", null, "Phone", -1), H(k("input", {
						"onUpdate:modelValue": t[5] ||= (e) => d.phone = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, d.phone]])]),
					k("label", Wa, [t[28] ||= k("span", null, "National ID (CNIC)", -1), H(k("input", {
						"onUpdate:modelValue": t[6] ||= (e) => d.national_id = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[V, d.national_id]])]),
					k("label", Ga, [t[29] ||= k("span", null, "Joined on", -1), H(k("input", {
						"onUpdate:modelValue": t[7] ||= (e) => d.joined_on = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, d.joined_on]])]),
					k("label", Ka, [t[30] ||= k("span", null, "Monthly salary", -1), H(k("input", {
						"onUpdate:modelValue": t[8] ||= (e) => d.salary = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, d.salary]])]),
					k("label", qa, [t[31] ||= k("span", null, "Monthly allowances", -1), H(k("input", {
						"onUpdate:modelValue": t[9] ||= (e) => d.allowance = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, d.allowance]])]),
					k("label", Ja, [t[32] ||= k("span", null, "Monthly income tax to hold back", -1), H(k("input", {
						"onUpdate:modelValue": t[10] ||= (e) => d.tax = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, d.tax]])])
				]),
				k("label", Ya, [t[33] ||= k("span", null, "Notes", -1), H(k("input", {
					"onUpdate:modelValue": t[11] ||= (e) => d.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, d.notes]])]),
				d.id ? (P(), O("label", Xa, [H(k("input", {
					"onUpdate:modelValue": t[12] ||= (e) => d.is_active = e,
					type: "checkbox"
				}, null, 512), [[an, d.is_active]]), t[34] ||= k("span", null, "Still working here", -1)])) : D("", !0),
				i.value ? (P(), O("p", Za, R(i.value), 1)) : D("", !0),
				t[35] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Save employee", -1)
			], 32)) : D("", !0),
			o.value === "pay" ? (P(), O("form", {
				key: 2,
				class: "acc-card",
				onSubmit: U(y, ["prevent"])
			}, [
				k("div", Qa, [k("h2", null, "Pay salary: " + R(f.name), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[13] ||= (e) => o.value = ""
				}, "Cancel")]),
				k("div", $a, [
					k("label", eo, [t[36] ||= k("span", null, "Salary month", -1), H(k("input", {
						"onUpdate:modelValue": t[14] ||= (e) => f.month = e,
						type: "month",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, f.month]])]),
					k("label", to, [t[37] ||= k("span", null, "Paid on", -1), H(k("input", {
						"onUpdate:modelValue": t[15] ||= (e) => f.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, f.date]])]),
					k("label", no, [t[38] ||= k("span", null, "Salary", -1), H(k("input", {
						"onUpdate:modelValue": t[16] ||= (e) => f.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, f.amount]])]),
					k("label", ro, [k("span", null, "Advance to recover (owes " + R(z(J)(f.advance) || "0.00") + ")", 1), H(k("input", {
						"onUpdate:modelValue": t[17] ||= (e) => f.deduct_advance = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[V, f.deduct_advance]])]),
					k("label", io, [t[39] ||= k("span", null, "Paid from", -1), H(k("select", {
						"onUpdate:modelValue": t[18] ||= (e) => f.account_id = e,
						class: "acc-select",
						required: ""
					}, [(P(!0), O(s, null, L(l.value, (e) => (P(), O("option", {
						key: e.id,
						value: e.id
					}, R(z(Y)(e)), 9, ao))), 128))], 512), [[B, f.account_id]])])
				]),
				k("p", oo, " Paid out: " + R(z(J)(Math.max(0, Number(f.amount || 0) - Number(f.deduct_advance || 0))) || "0.00"), 1),
				i.value ? (P(), O("p", so, R(i.value), 1)) : D("", !0),
				t[40] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Post salary", -1)
			], 32)) : D("", !0),
			o.value === "advance" ? (P(), O("form", {
				key: 3,
				class: "acc-card",
				onSubmit: U(x, ["prevent"])
			}, [
				k("div", co, [k("h2", null, "Advance to " + R(p.name), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[19] ||= (e) => o.value = ""
				}, "Cancel")]),
				k("div", lo, [
					k("label", uo, [t[41] ||= k("span", null, "Date", -1), H(k("input", {
						"onUpdate:modelValue": t[20] ||= (e) => p.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, p.date]])]),
					k("label", fo, [t[42] ||= k("span", null, "Amount", -1), H(k("input", {
						"onUpdate:modelValue": t[21] ||= (e) => p.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, p.amount]])]),
					k("label", po, [t[43] ||= k("span", null, "Paid from", -1), H(k("select", {
						"onUpdate:modelValue": t[22] ||= (e) => p.account_id = e,
						class: "acc-select",
						required: ""
					}, [(P(!0), O(s, null, L(l.value, (e) => (P(), O("option", {
						key: e.id,
						value: e.id
					}, R(z(Y)(e)), 9, mo))), 128))], 512), [[B, p.account_id]])])
				]),
				i.value ? (P(), O("p", ho, R(i.value), 1)) : D("", !0),
				t[44] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Post advance", -1)
			], 32)) : D("", !0),
			a.value ? (P(), O("p", go, R(a.value), 1)) : D("", !0),
			i.value && !o.value ? (P(), O("p", _o, R(i.value), 1)) : D("", !0),
			k("section", vo, [k("div", yo, [t[45] ||= k("h2", null, "Employees", -1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: t[23] ||= (e) => z(Q)(c.value, "employees")
			}, "Export CSV")]), k("div", bo, [k("table", {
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
			])], -1), k("tbody", null, [(P(!0), O(s, null, L(r.value, (e) => (P(), O("tr", { key: e.id }, [
				k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => ee(e)
				}, R(e.name), 9, xo), e.is_active ? D("", !0) : (P(), O("span", So, "Left"))]),
				k("td", null, R(e.designation), 1),
				k("td", null, R(e.phone), 1),
				k("td", Co, R(e.joined_on), 1),
				k("td", wo, R(z(J)(e.salary)), 1),
				k("td", To, R(z(J)(e.advance)), 1),
				k("td", Eo, [z(W).can.post ? (P(), O("div", Do, [
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => v(e)
					}, "Pay salary", 8, Oo),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => b(e)
					}, "Advance", 8, ko),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => g(e)
					}, "Edit", 8, Ao)
				])) : D("", !0)])
			]))), 128)), r.value.length ? D("", !0) : (P(), O("tr", jo, [...t[46] ||= [k("td", {
				colspan: "7",
				class: "acc-muted"
			}, "No employees recorded yet.", -1)]]))])], 512)])])
		]));
	}
}, No = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Po = {
	key: 1,
	class: "acc-message acc-message-bad"
}, Fo = { class: "acc-head" }, Io = { class: "acc-grid" }, Lo = { class: "acc-field" }, Ro = { class: "acc-field" }, zo = { class: "acc-field" }, Bo = {
	class: "acc-field acc-picker",
	style: { "margin-top": "16px" }
}, Vo = {
	key: 0,
	class: "acc-picker-list"
}, Ho = ["onClick"], Uo = { class: "acc-muted" }, Wo = {
	class: "acc-table-wrap",
	style: { "margin-top": "12px" }
}, Go = { class: "acc-table" }, Ko = { class: "acc-muted" }, qo = { class: "acc-num" }, Jo = ["onUpdate:modelValue"], Yo = ["onUpdate:modelValue"], Xo = { class: "acc-num" }, Zo = ["onClick"], Qo = { key: 0 }, $o = { key: 0 }, es = { class: "acc-num" }, ts = {
	key: 0,
	class: "acc-message acc-message-bad"
}, ns = ["disabled"], rs = {
	key: 3,
	class: "acc-message acc-message-ok"
}, is = {
	key: 4,
	class: "acc-message acc-message-bad"
}, as = { class: "acc-card" }, os = { class: "acc-head" }, ss = { class: "acc-table-wrap" }, cs = { style: { "white-space": "nowrap" } }, ls = ["onClick"], us = { class: "acc-muted" }, ds = {
	key: 0,
	class: "acc-muted acc-small"
}, fs = { class: "acc-num" }, ps = { class: "acc-noprint" }, ms = ["onClick"], hs = { key: 0 }, gs = {
	__name: "PurchaseReturns",
	setup(e) {
		let t = I([]), n = I(""), r = I(""), i = I(!1), a = I(!1), o = I(null), c = F({
			supplier: null,
			date: W.today,
			notes: "",
			items: []
		}), l = F({
			term: "",
			options: [],
			open: !1
		}), u = null, d = T(() => W.can.post && W.can.stock), f = T(() => c.items.reduce((e, t) => e + Number(t.quantity || 0) * Number(t.unit_cost || 0), 0));
		async function p() {
			let e = await G("purchase-returns");
			e.ok ? t.value = e.data : n.value = e.error;
		}
		function m() {
			Object.assign(c, {
				supplier: null,
				date: W.today,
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
				let e = await G("products", { q: l.term });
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
			let e = await K("purchase-returns", {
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
			if (!await En(`Cancel ${e.number}? The stock goes back in and the voucher is voided.`)) return;
			let i = await K(`purchase-returns/${e.id}/void`);
			i.ok ? (t.value = i.data.returns, r.value = `${e.number} cancelled.`) : n.value = i.error;
		}
		return N(p), (e, u) => (P(), O("div", null, [
			d.value && !i.value ? (P(), O("div", No, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: m
			}, "New purchase return")])) : D("", !0),
			z(W).can.post && !z(W).can.stock ? (P(), O("p", Po, " A purchase return takes stock out, so it also needs the \"manage stock\" permission. ")) : D("", !0),
			i.value ? (P(), O("form", {
				key: 2,
				class: "acc-card",
				onSubmit: U(_, ["prevent"])
			}, [
				k("div", Fo, [u[7] ||= k("h2", null, "New purchase return", -1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: u[0] ||= (e) => i.value = !1
				}, "Cancel")]),
				k("div", Io, [
					k("label", Lo, [u[8] ||= k("span", null, "Supplier", -1), j(lr, {
						modelValue: c.supplier,
						"onUpdate:modelValue": u[1] ||= (e) => c.supplier = e,
						types: ["supplier"],
						placeholder: "Search suppliers"
					}, null, 8, ["modelValue"])]),
					k("label", Ro, [u[9] ||= k("span", null, "Date", -1), H(k("input", {
						"onUpdate:modelValue": u[2] ||= (e) => c.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, c.date]])]),
					k("label", zo, [u[10] ||= k("span", null, "Reason or note", -1), H(k("input", {
						"onUpdate:modelValue": u[3] ||= (e) => c.notes = e,
						type: "text",
						class: "acc-input",
						maxlength: "255"
					}, null, 512), [[V, c.notes]])])
				]),
				k("div", Bo, [
					u[11] ||= k("span", null, "Add an item", -1),
					H(k("input", {
						"onUpdate:modelValue": u[4] ||= (e) => l.term = e,
						type: "search",
						class: "acc-input",
						placeholder: "Product name, SKU or barcode",
						autocomplete: "off",
						onInput: h,
						onKeydown: u[5] ||= vn(U((e) => l.options.length === 1 && g(l.options[0]), ["prevent"]), ["enter"])
					}, null, 544), [[V, l.term]]),
					l.open && l.options.length ? (P(), O("ul", Vo, [(P(!0), O(s, null, L(l.options, (e) => (P(), O("li", { key: `${e.product_id}-${e.variant_id}` }, [k("button", {
						type: "button",
						onClick: (t) => g(e)
					}, [A(R(e.name) + " ", 1), k("span", Uo, R(e.sku) + " · in stock " + R(e.stock), 1)], 8, Ho)]))), 128))])) : D("", !0)
				]),
				k("div", Wo, [k("table", Go, [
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
					k("tbody", null, [(P(!0), O(s, null, L(c.items, (e, t) => (P(), O("tr", { key: `${e.product_id}-${e.variant_id}` }, [
						k("td", null, [A(R(e.name) + " ", 1), k("span", Ko, R(e.sku), 1)]),
						k("td", qo, R(e.stock), 1),
						k("td", null, [H(k("input", {
							"onUpdate:modelValue": (t) => e.quantity = t,
							type: "number",
							min: "1",
							step: "1",
							class: "acc-input acc-num",
							"aria-label": "Quantity"
						}, null, 8, Jo), [[V, e.quantity]])]),
						k("td", null, [H(k("input", {
							"onUpdate:modelValue": (t) => e.unit_cost = t,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num",
							"aria-label": "Unit cost"
						}, null, 8, Yo), [[V, e.unit_cost]])]),
						k("td", Xo, R(z(J)(Number(e.quantity || 0) * Number(e.unit_cost || 0))), 1),
						k("td", null, [k("button", {
							type: "button",
							class: "acc-btn acc-btn-small",
							"aria-label": "Remove item",
							onClick: (e) => c.items.splice(t, 1)
						}, " × ", 8, Zo)])
					]))), 128)), c.items.length ? D("", !0) : (P(), O("tr", Qo, [...u[12] ||= [k("td", {
						colspan: "6",
						class: "acc-muted"
					}, "No items yet.", -1)]]))]),
					c.items.length ? (P(), O("tfoot", $o, [k("tr", null, [
						u[13] ||= k("td", { colspan: "4" }, "Total", -1),
						k("td", es, R(z(J)(f.value)), 1),
						u[14] ||= k("td", null, null, -1)
					])])) : D("", !0)
				])]),
				n.value ? (P(), O("p", ts, R(n.value), 1)) : D("", !0),
				k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" },
					disabled: a.value
				}, R(a.value ? "Saving..." : "Post purchase return"), 9, ns)
			], 32)) : D("", !0),
			r.value ? (P(), O("p", rs, R(r.value), 1)) : D("", !0),
			n.value && !i.value ? (P(), O("p", is, R(n.value), 1)) : D("", !0),
			k("section", as, [k("div", os, [u[16] ||= k("h2", null, "Purchase returns", -1), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: u[6] ||= (e) => z(Q)(o.value, "purchase-returns")
			}, "Export CSV")]), k("div", ss, [k("table", {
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
			])], -1), k("tbody", null, [(P(!0), O(s, null, L(t.value, (e) => (P(), O("tr", { key: e.id }, [
				k("td", cs, R(e.date), 1),
				k("td", null, [e.voucher_id ? (P(), O("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => z(W).openVoucher = e.voucher_id
				}, R(e.number), 9, ls)) : (P(), O(s, { key: 1 }, [A(R(e.number), 1)], 64))]),
				k("td", null, R(e.supplier), 1),
				k("td", null, [(P(!0), O(s, null, L(e.items, (e, t) => (P(), O("div", { key: t }, [A(R(e.quantity) + " x " + R(e.name) + " ", 1), k("span", us, R(e.sku), 1)]))), 128)), e.notes ? (P(), O("div", ds, R(e.notes), 1)) : D("", !0)]),
				k("td", fs, R(z(J)(e.total)), 1),
				k("td", null, [k("span", { class: M(["acc-badge", { "acc-badge-void": e.status === "void" }]) }, R(e.status === "void" ? "Cancelled" : "Posted"), 3)]),
				k("td", ps, [z(W).can.manage && z(W).can.stock && e.status === "posted" ? (P(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-small acc-btn-danger",
					onClick: (t) => v(e)
				}, " Cancel ", 8, ms)) : D("", !0)])
			]))), 128)), t.value.length ? D("", !0) : (P(), O("tr", hs, [...u[17] ||= [k("td", {
				colspan: "7",
				class: "acc-muted"
			}, "No purchase returns yet.", -1)]]))])], 512)])])
		]));
	}
}, _s = { class: "acc-tiles" }, vs = { class: "acc-tile" }, ys = { class: "acc-tile" }, bs = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { margin: "16px 0" }
}, xs = { class: "acc-head" }, Ss = { class: "acc-grid" }, Cs = { class: "acc-field" }, ws = { class: "acc-field" }, Ts = { value: null }, Es = ["value"], Ds = {
	key: 0,
	class: "acc-field"
}, Os = { class: "acc-field" }, ks = {
	key: 1,
	class: "acc-field"
}, As = {
	key: 2,
	class: "acc-field"
}, js = ["value"], Ms = { class: "acc-field" }, Ns = { class: "acc-field" }, Ps = { class: "acc-field" }, Fs = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, Is = {
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, Ls = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Rs = { class: "acc-head" }, zs = { style: { margin: "0 0 12px" } }, Bs = { class: "acc-grid" }, Vs = { class: "acc-field" }, Hs = {
	key: 0,
	class: "acc-field"
}, Us = ["value"], Ws = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Gs = {
	type: "submit",
	class: "acc-btn acc-btn-primary",
	style: { "margin-top": "16px" }
}, Ks = {
	key: 3,
	class: "acc-message acc-message-ok"
}, qs = {
	key: 4,
	class: "acc-message acc-message-bad"
}, Js = { class: "acc-card acc-print" }, Ys = { class: "acc-head" }, Xs = { class: "acc-row acc-noprint" }, Zs = ["value"], Qs = { class: "acc-table-wrap" }, $s = { style: { "white-space": "nowrap" } }, ec = ["onClick"], tc = { class: "acc-num" }, nc = {
	key: 0,
	class: "acc-badge"
}, rc = { class: "acc-noprint" }, ic = {
	key: 0,
	class: "acc-row",
	style: {
		gap: "6px",
		"flex-wrap": "nowrap"
	}
}, ac = ["onClick"], oc = ["onClick"], sc = ["onClick"], cc = { key: 0 }, lc = {
	__name: "Cheques",
	setup(e) {
		let t = I({
			rows: [],
			pending_received: 0,
			pending_issued: 0
		}), n = I("pending"), r = I(""), i = I(""), a = I(""), o = I(null), c = T(() => X((e) => e.kind === "bank")), l = T(() => X((e) => !["cash", "bank"].includes(e.kind) && !["cheques_in_hand", "cheques_issued"].includes(e.system_key))), u = F({
			direction: "received",
			party: null,
			party_name: "",
			account_id: null,
			cheque_no: "",
			bank_name: "",
			bank_account_id: null,
			cheque_date: W.today,
			date: W.today,
			amount: "",
			notes: ""
		}), d = F({
			id: null,
			action: "clear",
			label: "",
			received: !0,
			date: W.today,
			bank_account_id: null
		}), f = T(() => t.value.rows.filter((e) => !n.value || e.status === n.value));
		async function p() {
			let e = await G("cheques");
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
				cheque_date: W.today,
				date: W.today,
				amount: "",
				notes: ""
			});
		}
		async function h() {
			r.value = "";
			let e = await K("cheques", {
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
				label: `${e.cheque_no} · ${e.party_name || e.account} · ${J(e.amount)}`,
				date: t === "clear" && e.cheque_date > W.today ? e.cheque_date : W.today,
				bank_account_id: e.bank_account_id || c.value[0]?.id || null
			});
		}
		async function _() {
			r.value = "";
			let e = await K(`cheques/${d.id}/${d.action}`, {
				date: d.date,
				bank_account_id: d.action === "clear" && d.received ? d.bank_account_id : null
			});
			e.ok ? (t.value = e.data, a.value = "", i.value = d.action === "clear" ? "Cheque cleared." : "Cheque marked as returned unpaid.") : r.value = e.error;
		}
		async function v(e) {
			if (!await En(`Cancel cheque ${e.cheque_no}? Its voucher will be voided.`)) return;
			r.value = "";
			let n = await K(`cheques/${e.id}/cancel`);
			n.ok ? (t.value = n.data, i.value = "Cheque cancelled.") : r.value = n.error;
		}
		let y = {
			pending: "Pending",
			cleared: "Cleared",
			bounced: "Returned unpaid",
			cancelled: "Cancelled"
		};
		return N(p), (e, p) => (P(), O("div", null, [
			k("div", _s, [k("div", vs, [p[18] ||= k("span", null, "Cheques in hand (not yet cleared)", -1), k("strong", null, R(z(q)(t.value.pending_received)), 1)]), k("div", ys, [p[19] ||= k("span", null, "Cheques issued (not yet cleared)", -1), k("strong", null, R(z(q)(t.value.pending_issued)), 1)])]),
			z(W).can.post && !a.value ? (P(), O("div", bs, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: p[0] ||= (e) => m("received")
			}, "Cheque received"), k("button", {
				type: "button",
				class: "acc-btn",
				onClick: p[1] ||= (e) => m("issued")
			}, "Cheque issued")])) : D("", !0),
			a.value === "form" ? (P(), O("form", {
				key: 1,
				class: "acc-card",
				onSubmit: U(h, ["prevent"])
			}, [
				k("div", xs, [k("h2", null, R(u.direction === "received" ? "Cheque received" : "Cheque issued"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: p[2] ||= (e) => a.value = ""
				}, "Cancel")]),
				k("div", Ss, [
					k("div", Cs, [k("span", null, R(u.direction === "received" ? "Received from" : "Given to"), 1), j(lr, {
						modelValue: u.party,
						"onUpdate:modelValue": p[3] ||= (e) => u.party = e,
						types: u.direction === "received" ? ["customer", "supplier"] : ["supplier", "customer"]
					}, null, 8, ["modelValue", "types"])]),
					k("label", ws, [p[20] ||= k("span", null, "Or another account (loan, capital, expense...)", -1), H(k("select", {
						"onUpdate:modelValue": p[4] ||= (e) => u.account_id = e,
						class: "acc-select"
					}, [k("option", Ts, R(u.direction === "received" ? "Customer balance (receivable)" : "Supplier balance (payable)"), 1), (P(!0), O(s, null, L(l.value, (e) => (P(), O("option", {
						key: e.id,
						value: e.id
					}, R(z(Y)(e)), 9, Es))), 128))], 512), [[B, u.account_id]])]),
					u.party ? D("", !0) : (P(), O("label", Ds, [p[21] ||= k("span", null, "Name on the cheque", -1), H(k("input", {
						"onUpdate:modelValue": p[5] ||= (e) => u.party_name = e,
						type: "text",
						class: "acc-input",
						maxlength: "160"
					}, null, 512), [[V, u.party_name]])])),
					k("label", Os, [p[22] ||= k("span", null, "Cheque number", -1), H(k("input", {
						"onUpdate:modelValue": p[6] ||= (e) => u.cheque_no = e,
						type: "text",
						class: "acc-input",
						maxlength: "60",
						required: ""
					}, null, 512), [[V, u.cheque_no]])]),
					u.direction === "received" ? (P(), O("label", ks, [p[23] ||= k("span", null, "Their bank", -1), H(k("input", {
						"onUpdate:modelValue": p[7] ||= (e) => u.bank_name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[V, u.bank_name]])])) : (P(), O("label", As, [p[24] ||= k("span", null, "Drawn on our bank account", -1), H(k("select", {
						"onUpdate:modelValue": p[8] ||= (e) => u.bank_account_id = e,
						class: "acc-select",
						required: ""
					}, [(P(!0), O(s, null, L(c.value, (e) => (P(), O("option", {
						key: e.id,
						value: e.id
					}, R(z(Y)(e)), 9, js))), 128))], 512), [[B, u.bank_account_id]])])),
					k("label", Ms, [p[25] ||= k("span", null, "Date written on the cheque", -1), H(k("input", {
						"onUpdate:modelValue": p[9] ||= (e) => u.cheque_date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, u.cheque_date]])]),
					k("label", Ns, [k("span", null, R(u.direction === "received" ? "Received on" : "Given on"), 1), H(k("input", {
						"onUpdate:modelValue": p[10] ||= (e) => u.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[V, u.date]])]),
					k("label", Ps, [p[26] ||= k("span", null, "Amount", -1), H(k("input", {
						"onUpdate:modelValue": p[11] ||= (e) => u.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[V, u.amount]])])
				]),
				k("label", Fs, [p[27] ||= k("span", null, "Notes", -1), H(k("input", {
					"onUpdate:modelValue": p[12] ||= (e) => u.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[V, u.notes]])]),
				k("p", Is, R(u.direction === "received" ? "The customer balance goes down now. The bank balance goes up when the cheque clears." : "The supplier balance goes down now. The bank balance goes down when the cheque clears."), 1),
				r.value ? (P(), O("p", Ls, R(r.value), 1)) : D("", !0),
				p[28] ||= k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Save cheque", -1)
			], 32)) : D("", !0),
			a.value === "settle" ? (P(), O("form", {
				key: 2,
				class: "acc-card",
				onSubmit: U(_, ["prevent"])
			}, [
				k("div", Rs, [k("h2", null, R(d.action === "clear" ? "Cheque cleared" : "Cheque returned unpaid"), 1), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: p[13] ||= (e) => a.value = ""
				}, "Cancel")]),
				k("p", zs, R(d.label), 1),
				k("div", Bs, [k("label", Vs, [k("span", null, R(d.action === "clear" ? "Cleared on" : "Returned on"), 1), H(k("input", {
					"onUpdate:modelValue": p[14] ||= (e) => d.date = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, d.date]])]), d.action === "clear" && d.received ? (P(), O("label", Hs, [p[29] ||= k("span", null, "Paid into", -1), H(k("select", {
					"onUpdate:modelValue": p[15] ||= (e) => d.bank_account_id = e,
					class: "acc-select",
					required: ""
				}, [(P(!0), O(s, null, L(c.value, (e) => (P(), O("option", {
					key: e.id,
					value: e.id
				}, R(z(Y)(e)), 9, Us))), 128))], 512), [[B, d.bank_account_id]])])) : D("", !0)]),
				r.value ? (P(), O("p", Ws, R(r.value), 1)) : D("", !0),
				k("button", Gs, R(d.action === "clear" ? "Post clearing" : "Post return"), 1)
			], 32)) : D("", !0),
			i.value ? (P(), O("p", Ks, R(i.value), 1)) : D("", !0),
			r.value && !a.value ? (P(), O("p", qs, R(r.value), 1)) : D("", !0),
			k("section", Js, [k("div", Ys, [p[31] ||= k("h2", null, "Cheques", -1), k("div", Xs, [H(k("select", {
				"onUpdate:modelValue": p[16] ||= (e) => n.value = e,
				class: "acc-select",
				"aria-label": "Status",
				style: { width: "170px" }
			}, [p[30] ||= k("option", { value: "" }, "All", -1), (P(), O(s, null, L(y, (e, t) => k("option", {
				key: t,
				value: t
			}, R(e), 9, Zs)), 64))], 512), [[B, n.value]]), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small",
				onClick: p[17] ||= (e) => z(Q)(o.value, "cheques")
			}, "Export CSV")])]), k("div", Qs, [k("table", {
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
			])], -1), k("tbody", null, [(P(!0), O(s, null, L(f.value, (e) => (P(), O("tr", { key: e.id }, [
				k("td", $s, R(e.cheque_date), 1),
				k("td", null, [e.voucher_id ? (P(), O("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => z(W).openVoucher = e.voucher_id
				}, R(e.cheque_no), 9, ec)) : (P(), O(s, { key: 1 }, [A(R(e.cheque_no), 1)], 64))]),
				k("td", null, R(e.direction === "received" ? "Received" : "Issued"), 1),
				k("td", null, R(e.party_name || e.account), 1),
				k("td", null, R(e.direction === "received" && e.bank_name || e.bank_account), 1),
				k("td", tc, R(z(J)(e.amount)), 1),
				k("td", null, [
					k("span", { class: M(["acc-badge", { "acc-badge-void": ["bounced", "cancelled"].includes(e.status) }]) }, R(y[e.status]), 3),
					e.due ? (P(), O("span", nc, "Due")) : D("", !0),
					e.settled_on ? (P(), O(s, { key: 1 }, [A(R(e.settled_on), 1)], 64)) : D("", !0)
				]),
				k("td", rc, [e.status === "pending" && z(W).can.post ? (P(), O("div", ic, [
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => g(e, "clear")
					}, "Cleared", 8, ac),
					k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => g(e, "bounce")
					}, "Returned", 8, oc),
					z(W).can.manage ? (P(), O("button", {
						key: 0,
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => v(e)
					}, "Cancel", 8, sc)) : D("", !0)
				])) : D("", !0)])
			]))), 128)), f.value.length ? D("", !0) : (P(), O("tr", cc, [...p[32] ||= [k("td", {
				colspan: "8",
				class: "acc-muted"
			}, "No cheques here.", -1)]]))])], 512)])])
		]));
	}
}, uc = ["src"], dc = {
	key: 1,
	class: "acc-print-only acc-print-line"
}, $ = {
	__name: "PrintBrand",
	props: { part: {
		type: String,
		default: "top"
	} },
	setup(e) {
		let t = window.Inventoros.Inertia.usePage(), n = T(() => t.props.printBranding ?? {});
		return (t, r) => e.part === "top" && n.value.logo ? (P(), O("img", {
			key: 0,
			src: n.value.logo,
			alt: "",
			class: "acc-print-only acc-print-logo"
		}, null, 8, uc)) : e.part === "bottom" && n.value.line ? (P(), O("p", dc, R(n.value.line), 1)) : D("", !0);
	}
}, fc = { class: "acc-row" }, pc = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "220px"
	}
}, mc = ["value"], hc = {
	class: "acc-field",
	style: { width: "160px" }
}, gc = {
	class: "acc-field",
	style: { width: "190px" }
}, _c = { style: {
	display: "flex",
	gap: "8px",
	"align-items": "center"
} }, vc = ["disabled"], yc = {
	key: 0,
	class: "acc-message acc-message-bad"
}, bc = {
	key: 1,
	class: "acc-message acc-message-ok"
}, xc = { class: "acc-tiles" }, Sc = { class: "acc-tile" }, Cc = { class: "acc-tile" }, wc = { class: "acc-tile" }, Tc = { class: "acc-tile" }, Ec = {
	key: 0,
	class: "acc-tile"
}, Dc = {
	class: "acc-card acc-print",
	style: { "margin-top": "16px" }
}, Oc = { class: "acc-head" }, kc = { class: "acc-muted acc-small" }, Ac = { class: "acc-row acc-noprint" }, jc = {
	key: 0,
	class: "acc-small acc-muted"
}, Mc = { class: "acc-table-wrap" }, Nc = {
	class: "acc-noprint",
	style: { width: "36px" }
}, Pc = ["checked"], Fc = { class: "acc-noprint" }, Ic = ["value", "aria-label"], Lc = { style: { "white-space": "nowrap" } }, Rc = ["onClick"], zc = { class: "acc-num" }, Bc = { class: "acc-num" }, Vc = { style: { "white-space": "nowrap" } }, Hc = { key: 0 }, Uc = {
	__name: "Reconcile",
	setup(e) {
		let t = T(() => X((e) => ["bank", "cash"].includes(e.kind)).sort((e, t) => (e.kind === "bank" ? 0 : 1) - (t.kind === "bank" ? 0 : 1))), n = F({
			account_id: null,
			to: W.today,
			all: !1,
			statement: ""
		}), r = I(null), i = I([]), a = I(""), o = I(""), c = I(!1), l = I(null), u = () => window.print();
		async function d() {
			if (a.value = "", !n.account_id) {
				a.value = "Add a bank account under \"Accounts and banks\" first.";
				return;
			}
			c.value = !0;
			let e = await G("reconciliation", {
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
			let t = await K("reconcile", {
				account_id: n.account_id,
				line_ids: i.value,
				cleared_on: e ? n.to : null
			});
			t.ok ? (o.value = e ? `${t.data.changed} entries marked as cleared on ${n.to}.` : `${t.data.changed} entries marked as not cleared.`, d()) : a.value = t.error;
		}
		return N(() => {
			n.account_id = t.value[0]?.id ?? null, n.account_id && d();
		}), (e, f) => (P(), O("div", null, [k("form", {
			class: "acc-card acc-noprint",
			onSubmit: U(d, ["prevent"])
		}, [
			k("div", fc, [
				k("label", pc, [f[8] ||= k("span", null, "Bank account", -1), H(k("select", {
					"onUpdate:modelValue": f[0] ||= (e) => n.account_id = e,
					class: "acc-select"
				}, [(P(!0), O(s, null, L(t.value, (e) => (P(), O("option", {
					key: e.id,
					value: e.id
				}, R(z(Y)(e)), 9, mc))), 128))], 512), [[B, n.account_id]])]),
				k("label", hc, [f[9] ||= k("span", null, "Statement date", -1), H(k("input", {
					"onUpdate:modelValue": f[1] ||= (e) => n.to = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[V, n.to]])]),
				k("label", gc, [f[10] ||= k("span", null, "Closing balance on statement", -1), H(k("input", {
					"onUpdate:modelValue": f[2] ||= (e) => n.statement = e,
					type: "number",
					step: "0.01",
					class: "acc-input acc-num"
				}, null, 512), [[V, n.statement]])]),
				k("label", _c, [H(k("input", {
					"onUpdate:modelValue": f[3] ||= (e) => n.all = e,
					type: "checkbox"
				}, null, 512), [[an, n.all]]), f[11] ||= k("span", null, "Show cleared entries of this month too", -1)]),
				k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					disabled: c.value
				}, R(c.value ? "Working..." : "Show"), 9, vc)
			]),
			a.value ? (P(), O("p", yc, R(a.value), 1)) : D("", !0),
			o.value ? (P(), O("p", bc, R(o.value), 1)) : D("", !0)
		], 32), r.value ? (P(), O(s, { key: 0 }, [k("div", xc, [
			k("div", Sc, [f[12] ||= k("span", null, "Balance in the books", -1), k("strong", null, R(z(q)(r.value.book_balance)), 1)]),
			k("div", Cc, [f[13] ||= k("span", null, "Deposits not yet at the bank", -1), k("strong", null, R(z(q)(r.value.uncleared_deposits)), 1)]),
			k("div", wc, [f[14] ||= k("span", null, "Payments not yet at the bank", -1), k("strong", null, R(z(q)(r.value.uncleared_payments)), 1)]),
			k("div", Tc, [f[15] ||= k("span", null, "Statement should show", -1), k("strong", null, R(z(q)(r.value.cleared_balance)), 1)]),
			p.value === null ? D("", !0) : (P(), O("div", Ec, [
				f[16] ||= k("span", null, "Difference from the statement", -1),
				k("strong", { class: M(p.value === 0 ? "acc-pos" : "acc-neg") }, R(z(q)(p.value)), 3),
				k("small", null, R(p.value === 0 ? "Reconciled." : "Tick more entries, or add what is missing (bank charges, profit, direct deposits)."), 1)
			]))
		]), k("section", Dc, [
			j($),
			k("div", Oc, [k("div", null, [k("h2", null, R(n.all ? "Entries" : "Entries not yet on the statement"), 1), k("div", kc, R(z(W).organization) + " · " + R(r.value.account.code) + " " + R(r.value.account.name) + " · up to " + R(r.value.to), 1)]), k("div", Ac, [
				i.value.length ? (P(), O("span", jc, R(i.value.length) + " ticked · " + R(z(J)(m.value) || "0.00"), 1)) : D("", !0),
				z(W).can.post ? (P(), O(s, { key: 1 }, [k("button", {
					type: "button",
					class: "acc-btn acc-btn-primary acc-btn-small",
					onClick: f[4] ||= (e) => g(!0)
				}, "Mark as cleared"), n.all ? (P(), O("button", {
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
					onClick: f[6] ||= (e) => z(Q)(l.value, "bank-reconciliation")
				}, "Export CSV")
			])]),
			k("div", Mc, [k("table", {
				ref_key: "table",
				ref: l,
				class: "acc-table"
			}, [k("thead", null, [k("tr", null, [
				k("th", Nc, [k("input", {
					type: "checkbox",
					"aria-label": "Tick all",
					checked: r.value.lines.length > 0 && i.value.length === r.value.lines.length,
					onChange: h
				}, null, 40, Pc)]),
				f[17] ||= k("th", null, "Date", -1),
				f[18] ||= k("th", null, "Voucher", -1),
				f[19] ||= k("th", null, "Details", -1),
				f[20] ||= k("th", null, "Reference", -1),
				f[21] ||= k("th", { class: "acc-num" }, "Deposit", -1),
				f[22] ||= k("th", { class: "acc-num" }, "Payment", -1),
				f[23] ||= k("th", null, "Cleared on", -1)
			])]), k("tbody", null, [(P(!0), O(s, null, L(r.value.lines, (e) => (P(), O("tr", { key: e.id }, [
				k("td", Fc, [H(k("input", {
					"onUpdate:modelValue": f[7] ||= (e) => i.value = e,
					type: "checkbox",
					value: e.id,
					"aria-label": `Tick ${e.number}`
				}, null, 8, Ic), [[an, i.value]])]),
				k("td", Lc, R(e.date), 1),
				k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => z(W).openVoucher = e.voucher_id
				}, R(e.number), 9, Rc)]),
				k("td", null, R(e.details), 1),
				k("td", null, R(e.reference), 1),
				k("td", zc, R(z(J)(e.debit)), 1),
				k("td", Bc, R(z(J)(e.credit)), 1),
				k("td", Vc, R(e.cleared_on), 1)
			]))), 128)), r.value.lines.length ? D("", !0) : (P(), O("tr", Hc, [...f[24] ||= [k("td", {
				colspan: "8",
				class: "acc-muted"
			}, "Nothing outstanding. Every entry up to this date is cleared.", -1)]]))])], 512)]),
			j($, { part: "bottom" })
		])], 64)) : D("", !0)]));
	}
}, Wc = {
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Gc = {
	key: 0,
	class: "acc-message acc-message-ok acc-noprint"
}, Kc = {
	key: 1,
	class: "acc-message acc-message-bad acc-noprint"
}, qc = {
	key: 2,
	class: "acc-card"
}, Jc = { class: "acc-head" }, Yc = { class: "acc-row" }, Xc = { class: "acc-table-wrap" }, Zc = { class: "acc-table" }, Qc = [
	"onUpdate:modelValue",
	"aria-label",
	"disabled"
], $c = ["value"], el = [
	"onUpdate:modelValue",
	"aria-label",
	"disabled"
], tl = { key: 0 }, nl = ["disabled"], rl = { class: "acc-head" }, il = { class: "acc-grid" }, al = { class: "acc-field" }, ol = { class: "acc-field" }, sl = { class: "acc-field" }, cl = { class: "acc-field" }, ll = { class: "acc-field" }, ul = { class: "acc-field" }, dl = { class: "acc-field" }, fl = { class: "acc-field" }, pl = { class: "acc-field" }, ml = ["value"], hl = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, gl = { style: { margin: "12px 0 0" } }, _l = {
	key: 0,
	class: "acc-message acc-message-bad"
}, vl = {
	key: 1,
	class: "acc-card acc-print"
}, yl = { class: "acc-head" }, bl = { class: "acc-muted acc-small" }, xl = { class: "acc-row acc-noprint" }, Sl = { class: "acc-grid" }, Cl = { key: 0 }, wl = { key: 1 }, Tl = { key: 2 }, El = {
	class: "acc-two",
	style: { "margin-top": "16px" }
}, Dl = { class: "acc-table-wrap" }, Ol = { class: "acc-table" }, kl = { class: "acc-num" }, Al = { class: "acc-num" }, jl = { class: "acc-num" }, Ml = { class: "acc-total" }, Nl = { class: "acc-num" }, Pl = { class: "acc-table-wrap" }, Fl = { class: "acc-table" }, Il = { class: "acc-num" }, Ll = { class: "acc-num" }, Rl = { class: "acc-num" }, zl = { class: "acc-num" }, Bl = { class: "acc-total" }, Vl = { class: "acc-num" }, Hl = { style: {
	margin: "16px 0 0",
	"font-size": "1.1em"
} }, Ul = {
	key: 0,
	class: "acc-muted",
	style: { margin: "8px 0 0" }
}, Wl = { class: "acc-head" }, Gl = { class: "acc-muted acc-small" }, Kl = { class: "acc-row acc-noprint" }, ql = { class: "acc-table-wrap" }, Jl = { class: "acc-num" }, Yl = { class: "acc-num" }, Xl = { class: "acc-num" }, Zl = { class: "acc-num" }, Ql = { class: "acc-num" }, $l = { class: "acc-num" }, eu = ["onClick"], tu = { class: "acc-num" }, nu = { class: "acc-num" }, ru = { class: "acc-num acc-muted" }, iu = { class: "acc-noprint" }, au = {
	class: "acc-row",
	style: {
		gap: "6px",
		"flex-wrap": "nowrap"
	}
}, ou = ["onClick"], su = ["onClick"], cu = ["onClick"], lu = { key: 0 }, uu = {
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
		], n = I("payslips"), r = I(""), i = I(""), a = T(() => X((e) => ["cash", "bank"].includes(e.kind))), o = I(W.today), c = I([]), l = I(!1);
		async function u() {
			r.value = "";
			let e = await G("attendance", { date: o.value });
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
			let e = await K("attendance", {
				date: o.value,
				rows: c.value.map((e) => ({
					employee_id: e.employee_id,
					status: e.status || null,
					note: e.note || null
				}))
			});
			l.value = !1, e.ok ? (c.value = e.data.rows, i.value = `Attendance saved for ${o.value}.`) : r.value = e.error;
		}
		let p = I(W.today.slice(0, 7)), m = I({
			month: p.value,
			days: 0,
			rows: []
		}), h = I(null), g = I(""), _ = I(null), v = F({
			employee_id: null,
			name: "",
			advance: 0,
			date: W.today,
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
			let e = await G("payroll", { month: p.value });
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
				date: W.today,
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
			let e = await K("payslips", {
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
			if (!await En(`Cancel the ${p.value} payslip of ${e.name}? Its salary voucher will be voided.`)) return;
			r.value = "";
			let t = await K(`payslips/${e.payslip.id}/void`, { month: p.value });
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
		return N(y), (e, b) => (P(), O("div", null, [
			k("div", Wc, [k("button", {
				type: "button",
				class: M(["acc-btn", { "acc-btn-primary": n.value === "payslips" }]),
				onClick: b[0] ||= (e) => ae("payslips")
			}, "Payslips", 2), k("button", {
				type: "button",
				class: M(["acc-btn", { "acc-btn-primary": n.value === "attendance" }]),
				onClick: b[1] ||= (e) => ae("attendance")
			}, "Attendance", 2)]),
			i.value ? (P(), O("p", Gc, R(i.value), 1)) : D("", !0),
			r.value && g.value !== "form" ? (P(), O("p", Kc, R(r.value), 1)) : D("", !0),
			n.value === "attendance" ? (P(), O("section", qc, [
				k("div", Jc, [b[19] ||= k("h2", null, "Attendance", -1), k("div", Yc, [H(k("input", {
					"onUpdate:modelValue": b[2] ||= (e) => o.value = e,
					type: "date",
					class: "acc-input",
					"aria-label": "Day",
					style: { width: "160px" },
					onChange: u
				}, null, 544), [[V, o.value]]), z(W).can.post ? (P(), O(s, { key: 0 }, [k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: b[3] ||= (e) => d("present")
				}, "All present"), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: b[4] ||= (e) => d("holiday")
				}, "Holiday")], 64)) : D("", !0)])]),
				k("div", Xc, [k("table", Zc, [b[21] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Employee"),
					k("th", null, "Job title"),
					k("th", { style: { width: "200px" } }, "Mark"),
					k("th", null, "Note")
				])], -1), k("tbody", null, [(P(!0), O(s, null, L(c.value, (e) => (P(), O("tr", { key: e.employee_id }, [
					k("td", null, R(e.name), 1),
					k("td", null, R(e.designation), 1),
					k("td", null, [H(k("select", {
						"onUpdate:modelValue": (t) => e.status = t,
						class: "acc-select",
						"aria-label": `Mark for ${e.name}`,
						disabled: !z(W).can.post
					}, [(P(), O(s, null, L(t, (e) => k("option", {
						key: e.value,
						value: e.value
					}, R(e.label), 9, $c)), 64))], 8, Qc), [[B, e.status]])]),
					k("td", null, [H(k("input", {
						"onUpdate:modelValue": (t) => e.note = t,
						type: "text",
						class: "acc-input",
						maxlength: "120",
						"aria-label": `Note for ${e.name}`,
						disabled: !z(W).can.post
					}, null, 8, el), [[V, e.note]])])
				]))), 128)), c.value.length ? D("", !0) : (P(), O("tr", tl, [...b[20] ||= [k("td", {
					colspan: "4",
					class: "acc-muted"
				}, "No employees yet. Add them under Employees.", -1)]]))])])]),
				z(W).can.post && c.value.length ? (P(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" },
					disabled: l.value,
					onClick: f
				}, R(l.value ? "Saving..." : "Save attendance"), 9, nl)) : D("", !0)
			])) : (P(), O(s, { key: 3 }, [
				g.value === "form" ? (P(), O("form", {
					key: 0,
					class: "acc-card acc-noprint",
					onSubmit: U(C, ["prevent"])
				}, [
					k("div", rl, [k("h2", null, "Payslip " + R(p.value) + ": " + R(v.name), 1), k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: b[5] ||= (e) => g.value = ""
					}, "Cancel")]),
					k("div", il, [
						k("label", al, [b[22] ||= k("span", null, "Basic salary", -1), H(k("input", {
							"onUpdate:modelValue": b[6] ||= (e) => v.basic = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.basic]])]),
						k("label", ol, [b[23] ||= k("span", null, "Allowances", -1), H(k("input", {
							"onUpdate:modelValue": b[7] ||= (e) => v.allowances = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.allowances]])]),
						k("label", sl, [b[24] ||= k("span", null, "Overtime or bonus", -1), H(k("input", {
							"onUpdate:modelValue": b[8] ||= (e) => v.overtime = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.overtime]])]),
						k("label", cl, [b[25] ||= k("span", null, "Deduction for absent days", -1), H(k("input", {
							"onUpdate:modelValue": b[9] ||= (e) => v.absent_deduction = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.absent_deduction]])]),
						k("label", ll, [b[26] ||= k("span", null, "Other deductions (fines, late)", -1), H(k("input", {
							"onUpdate:modelValue": b[10] ||= (e) => v.other_deduction = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.other_deduction]])]),
						k("label", ul, [b[27] ||= k("span", null, "Income tax held back", -1), H(k("input", {
							"onUpdate:modelValue": b[11] ||= (e) => v.tax = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.tax]])]),
						k("label", dl, [k("span", null, "Advance to recover (owes " + R(z(J)(v.advance) || "0.00") + ")", 1), H(k("input", {
							"onUpdate:modelValue": b[12] ||= (e) => v.deduct_advance = e,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num"
						}, null, 512), [[V, v.deduct_advance]])]),
						k("label", fl, [b[28] ||= k("span", null, "Paid on", -1), H(k("input", {
							"onUpdate:modelValue": b[13] ||= (e) => v.date = e,
							type: "date",
							class: "acc-input",
							required: ""
						}, null, 512), [[V, v.date]])]),
						k("label", pl, [b[29] ||= k("span", null, "Paid from", -1), H(k("select", {
							"onUpdate:modelValue": b[14] ||= (e) => v.account_id = e,
							class: "acc-select",
							required: ""
						}, [(P(!0), O(s, null, L(a.value, (e) => (P(), O("option", {
							key: e.id,
							value: e.id
						}, R(z(Y)(e)), 9, ml))), 128))], 512), [[B, v.account_id]])])
					]),
					k("label", hl, [b[30] ||= k("span", null, "Notes", -1), H(k("input", {
						"onUpdate:modelValue": b[15] ||= (e) => v.notes = e,
						type: "text",
						class: "acc-input",
						maxlength: "255"
					}, null, 512), [[V, v.notes]])]),
					k("p", gl, [A(" Pay earned " + R(z(J)(x.value) || "0.00") + " · Net to pay ", 1), k("strong", { class: M({ "acc-neg": ee.value < 0 }) }, R(z(q)(ee.value)), 3)]),
					r.value ? (P(), O("p", _l, R(r.value), 1)) : D("", !0),
					b[31] ||= k("button", {
						type: "submit",
						class: "acc-btn acc-btn-primary",
						style: { "margin-top": "16px" }
					}, "Post payslip", -1)
				], 32)) : D("", !0),
				g.value === "view" && _.value ? (P(), O("section", vl, [
					j($),
					k("div", yl, [k("div", null, [k("h2", null, "Payslip " + R(m.value.month), 1), k("div", bl, R(z(W).organization), 1)]), k("div", xl, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: ie
					}, "Print"), k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: b[16] ||= (e) => g.value = ""
					}, "Close")])]),
					k("div", Sl, [
						k("div", null, [
							b[32] ||= k("span", { class: "acc-muted acc-small" }, "Employee", -1),
							b[33] ||= k("br", null, null, -1),
							A(R(_.value.name), 1)
						]),
						_.value.code ? (P(), O("div", Cl, [
							b[34] ||= k("span", { class: "acc-muted acc-small" }, "Employee number", -1),
							b[35] ||= k("br", null, null, -1),
							A(R(_.value.code), 1)
						])) : D("", !0),
						_.value.designation ? (P(), O("div", wl, [
							b[36] ||= k("span", { class: "acc-muted acc-small" }, "Job title", -1),
							b[37] ||= k("br", null, null, -1),
							A(R(_.value.designation), 1)
						])) : D("", !0),
						_.value.national_id ? (P(), O("div", Tl, [
							b[38] ||= k("span", { class: "acc-muted acc-small" }, "National ID", -1),
							b[39] ||= k("br", null, null, -1),
							A(R(_.value.national_id), 1)
						])) : D("", !0),
						k("div", null, [
							b[40] ||= k("span", { class: "acc-muted acc-small" }, "Paid on", -1),
							b[41] ||= k("br", null, null, -1),
							A(R(_.value.payslip.paid_on), 1)
						]),
						k("div", null, [
							b[42] ||= k("span", { class: "acc-muted acc-small" }, "Days", -1),
							b[43] ||= k("br", null, null, -1),
							A(R(_.value.payslip.days) + " in month · " + R(_.value.payslip.present) + " present · " + R(_.value.payslip.absent) + " absent · " + R(_.value.payslip.leave) + " leave", 1)
						])
					]),
					k("div", El, [k("div", Dl, [k("table", Ol, [b[48] ||= k("thead", null, [k("tr", null, [k("th", null, "Earnings"), k("th", { class: "acc-num" }, "Amount")])], -1), k("tbody", null, [
						k("tr", null, [b[44] ||= k("td", null, "Basic salary", -1), k("td", kl, R(z(J)(_.value.payslip.basic) || "0.00"), 1)]),
						k("tr", null, [b[45] ||= k("td", null, "Allowances", -1), k("td", Al, R(z(J)(_.value.payslip.allowances) || "0.00"), 1)]),
						k("tr", null, [b[46] ||= k("td", null, "Overtime or bonus", -1), k("td", jl, R(z(J)(_.value.payslip.overtime) || "0.00"), 1)]),
						k("tr", Ml, [b[47] ||= k("td", null, "Total earnings", -1), k("td", Nl, R(z(J)(re.value) || "0.00"), 1)])
					])])]), k("div", Pl, [k("table", Fl, [b[54] ||= k("thead", null, [k("tr", null, [k("th", null, "Deductions"), k("th", { class: "acc-num" }, "Amount")])], -1), k("tbody", null, [
						k("tr", null, [b[49] ||= k("td", null, "Absent days", -1), k("td", Il, R(z(J)(_.value.payslip.absent_deduction) || "0.00"), 1)]),
						k("tr", null, [b[50] ||= k("td", null, "Other deductions", -1), k("td", Ll, R(z(J)(_.value.payslip.other_deduction) || "0.00"), 1)]),
						k("tr", null, [b[51] ||= k("td", null, "Income tax", -1), k("td", Rl, R(z(J)(_.value.payslip.tax) || "0.00"), 1)]),
						k("tr", null, [b[52] ||= k("td", null, "Advance recovered", -1), k("td", zl, R(z(J)(_.value.payslip.advance_recovered) || "0.00"), 1)]),
						k("tr", Bl, [b[53] ||= k("td", null, "Total deductions", -1), k("td", Vl, R(z(J)(E.value) || "0.00"), 1)])
					])])])]),
					k("p", Hl, [
						b[55] ||= A("Net pay: ", -1),
						k("strong", null, R(z(q)(_.value.payslip.net)), 1),
						A(" · paid from " + R(_.value.payslip.paid_from), 1)
					]),
					_.value.payslip.notes ? (P(), O("p", Ul, R(_.value.payslip.notes), 1)) : D("", !0),
					b[56] ||= k("div", {
						class: "acc-row",
						style: {
							"margin-top": "48px",
							"justify-content": "space-between"
						}
					}, [k("span", null, "Employer signature: ____________________"), k("span", null, "Employee signature: ____________________")], -1),
					j($, { part: "bottom" })
				])) : D("", !0),
				k("section", { class: M(["acc-card", { "acc-print": g.value !== "view" }]) }, [
					j($),
					k("div", Wl, [k("div", null, [k("h2", null, "Payroll for " + R(m.value.month), 1), k("div", Gl, R(m.value.days) + " days in the month · net paid so far " + R(z(q)(ne.value)), 1)]), k("div", Kl, [H(k("input", {
						"onUpdate:modelValue": b[17] ||= (e) => p.value = e,
						type: "month",
						class: "acc-input",
						"aria-label": "Month",
						style: { width: "170px" },
						onChange: y
					}, null, 544), [[V, p.value]]), k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: b[18] ||= (e) => z(Q)(h.value, `payroll-${m.value.month}`)
					}, "Export CSV")])]),
					k("div", ql, [k("table", {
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
					])], -1), k("tbody", null, [(P(!0), O(s, null, L(m.value.rows, (e) => (P(), O("tr", { key: e.employee_id }, [
						k("td", null, R(e.name), 1),
						k("td", Jl, R(e.attendance.present), 1),
						k("td", Yl, R(e.attendance.absent), 1),
						k("td", Xl, R(e.attendance.leave), 1),
						e.payslip ? (P(), O(s, { key: 0 }, [
							k("td", Zl, R(z(J)(e.payslip.basic + e.payslip.allowances + e.payslip.overtime)), 1),
							k("td", Ql, R(z(J)(e.payslip.absent_deduction + e.payslip.other_deduction + e.payslip.tax + e.payslip.advance_recovered)), 1),
							k("td", $l, R(z(J)(e.payslip.net) || "0.00"), 1),
							k("td", null, [e.payslip.voucher_id ? (P(), O("button", {
								key: 0,
								type: "button",
								class: "acc-link",
								onClick: (t) => z(W).openVoucher = e.payslip.voucher_id
							}, R(e.payslip.voucher), 9, eu)) : D("", !0)])
						], 64)) : (P(), O(s, { key: 1 }, [
							k("td", tu, R(z(J)(e.suggested.basic + e.suggested.allowances)), 1),
							k("td", nu, R(z(J)(e.suggested.absent_deduction + e.suggested.tax + e.suggested.deduct_advance)), 1),
							k("td", ru, R(z(J)(e.suggested.basic + e.suggested.allowances - e.suggested.absent_deduction - e.suggested.tax - e.suggested.deduct_advance)), 1),
							b[57] ||= k("td", { class: "acc-muted" }, "Not paid yet", -1)
						], 64)),
						k("td", iu, [k("div", au, [e.payslip ? (P(), O(s, { key: 0 }, [k("button", {
							type: "button",
							class: "acc-btn acc-btn-small",
							onClick: (t) => w(e)
						}, "View", 8, ou), z(W).can.manage ? (P(), O("button", {
							key: 0,
							type: "button",
							class: "acc-btn acc-btn-small",
							onClick: (t) => te(e)
						}, "Cancel", 8, su)) : D("", !0)], 64)) : z(W).can.post ? (P(), O("button", {
							key: 1,
							type: "button",
							class: "acc-btn acc-btn-small",
							onClick: (t) => S(e)
						}, "Make payslip", 8, cu)) : D("", !0)])])
					]))), 128)), m.value.rows.length ? D("", !0) : (P(), O("tr", lu, [...b[58] ||= [k("td", {
						colspan: "9",
						class: "acc-muted"
					}, "No employees yet. Add them under Employees.", -1)]]))])], 512)]),
					j($, { part: "bottom" })
				], 2)
			], 64))
		]));
	}
}, du = {
	key: 0,
	class: "acc-message acc-message-ok"
}, fu = {
	key: 1,
	class: "acc-message acc-message-bad"
}, pu = { class: "acc-card" }, mu = { class: "acc-head" }, hu = { class: "acc-row" }, gu = {
	class: "acc-field",
	style: { width: "130px" }
}, _u = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "200px"
	}
}, vu = {
	key: 0,
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center"
	}
}, yu = { class: "acc-table-wrap" }, bu = { class: "acc-table" }, xu = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, Su = {
	key: 0,
	class: "acc-row",
	style: {
		gap: "6px",
		"justify-content": "flex-end"
	}
}, Cu = ["onClick"], wu = ["onClick"], Tu = { key: 0 }, Eu = {
	class: "acc-card acc-print",
	style: { "margin-top": "16px" }
}, Du = { class: "acc-head" }, Ou = { class: "acc-muted acc-small" }, ku = { class: "acc-row acc-noprint" }, Au = { class: "acc-table-wrap" }, ju = { class: "acc-group" }, Mu = { colspan: "15" }, Nu = ["onUpdate:modelValue", "aria-label"], Pu = { class: "acc-num" }, Fu = { class: "acc-noprint" }, Iu = ["onClick"], Lu = { class: "acc-total" }, Ru = { class: "acc-num" }, zu = ["disabled"], Bu = {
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
		], i = I(""), a = I(""), o = F({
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
			let e = await K(o.id ? `cost-centres/${o.id}` : "cost-centres", {
				code: o.code,
				name: o.name,
				is_active: o.is_active
			});
			e.ok ? (W.costCentres = e.data.cost_centres, o.open = !1, a.value = "Cost centre saved.") : i.value = e.error;
		}
		async function u(e) {
			if (!await En(`Delete cost centre ${e.code} ${e.name}?`)) return;
			i.value = "";
			let t = await K(`cost-centres/${e.id}/delete`);
			t.ok ? (W.costCentres = t.data.cost_centres, a.value = "Cost centre deleted.") : i.value = t.error;
		}
		let d = I(Number(W.today.slice(0, 4))), f = I([]), p = I(!1), m = I(null);
		async function h() {
			i.value = "";
			let e = await G("budgets", { year: d.value });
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
			let t = await Dn(`Budget for the whole of ${d.value}: ${e.code} ${e.name}`, g(e) || "");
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
			let e = await K("budgets", {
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
				to: W.today.startsWith(String(d.value)) ? W.today : `${d.value}-12-31`
			}
		}), ee = () => n("report", {
			name: "cost-centres",
			params: {}
		});
		return N(h), (e, t) => (P(), O("div", null, [
			a.value ? (P(), O("p", du, R(a.value), 1)) : D("", !0),
			i.value ? (P(), O("p", fu, R(i.value), 1)) : D("", !0),
			k("section", pu, [
				k("div", mu, [t[7] ||= k("div", null, [k("h2", null, "Cost centres"), k("div", { class: "acc-muted acc-small" }, "Branches, departments or projects. Pick one on a voucher line to see its own income and expense.")], -1), k("div", hu, [k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: ee
				}, "Cost centre report"), z(W).can.manage ? (P(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-primary acc-btn-small",
					onClick: t[0] ||= (e) => c()
				}, "New cost centre")) : D("", !0)])]),
				o.open ? (P(), O("form", {
					key: 0,
					class: "acc-row",
					style: { "margin-bottom": "12px" },
					onSubmit: U(l, ["prevent"])
				}, [
					k("label", gu, [t[8] ||= k("span", null, "Code", -1), H(k("input", {
						"onUpdate:modelValue": t[1] ||= (e) => o.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "20",
						required: ""
					}, null, 512), [[V, o.code]])]),
					k("label", _u, [t[9] ||= k("span", null, "Name", -1), H(k("input", {
						"onUpdate:modelValue": t[2] ||= (e) => o.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[V, o.name]])]),
					o.id ? (P(), O("label", vu, [H(k("input", {
						"onUpdate:modelValue": t[3] ||= (e) => o.is_active = e,
						type: "checkbox"
					}, null, 512), [[an, o.is_active]]), t[10] ||= k("span", null, "In use", -1)])) : D("", !0),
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
				k("div", yu, [k("table", bu, [t[13] ||= k("thead", null, [k("tr", null, [
					k("th", { style: { width: "130px" } }, "Code"),
					k("th", null, "Name"),
					k("th")
				])], -1), k("tbody", null, [(P(!0), O(s, null, L(z(W).costCentres, (e) => (P(), O("tr", { key: e.id }, [
					k("td", null, R(e.code), 1),
					k("td", null, [A(R(e.name) + " ", 1), e.is_active ? D("", !0) : (P(), O("span", xu, "Not in use"))]),
					k("td", null, [z(W).can.manage ? (P(), O("div", Su, [k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => c(e)
					}, "Edit", 8, Cu), k("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => u(e)
					}, "Delete", 8, wu)])) : D("", !0)])
				]))), 128)), z(W).costCentres.length ? D("", !0) : (P(), O("tr", Tu, [...t[12] ||= [k("td", {
					colspan: "3",
					class: "acc-muted"
				}, "No cost centres yet. They are optional.", -1)]]))])])])
			]),
			k("section", Eu, [
				k("div", Du, [k("div", null, [k("h2", null, "Budget " + R(d.value), 1), k("div", Ou, R(z(W).organization) + " · a figure per account per month", 1)]), k("div", ku, [
					H(k("input", {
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
						onClick: t[6] ||= (e) => z(Q)(m.value, `budget-${d.value}`)
					}, "Export CSV")
				])]),
				k("div", Au, [k("table", {
					ref_key: "table",
					ref: m,
					class: "acc-table"
				}, [k("thead", null, [k("tr", null, [
					t[14] ||= k("th", { style: { "min-width": "220px" } }, "Account", -1),
					(P(), O(s, null, L(r, (e) => k("th", {
						key: e,
						class: "acc-num",
						style: { "min-width": "96px" }
					}, R(e), 1)), 64)),
					t[15] ||= k("th", {
						class: "acc-num",
						style: { "min-width": "110px" }
					}, "Year", -1),
					t[16] ||= k("th", { class: "acc-noprint" }, null, -1)
				])]), k("tbody", null, [(P(!0), O(s, null, L(v.value, (e) => (P(), O(s, { key: e.type }, [
					k("tr", ju, [k("td", Mu, R(e.label), 1)]),
					(P(!0), O(s, null, L(e.rows, (e) => (P(), O("tr", { key: e.account_id }, [
						k("td", null, R(e.code) + " " + R(e.name), 1),
						(P(), O(s, null, L(r, (t, n) => k("td", {
							key: t,
							class: "acc-num"
						}, [z(W).can.manage ? H((P(), O("input", {
							key: 0,
							"onUpdate:modelValue": (t) => e.months[n] = t,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num",
							"aria-label": `${e.name} ${t}`
						}, null, 8, Nu)), [[V, e.months[n]]]) : (P(), O(s, { key: 1 }, [A(R(z(J)(e.months[n])), 1)], 64))])), 64)),
						k("td", Pu, R(z(J)(g(e))), 1),
						k("td", Fu, [z(W).can.manage ? (P(), O("button", {
							key: 0,
							type: "button",
							class: "acc-btn acc-btn-small",
							onClick: (t) => y(e)
						}, "Spread", 8, Iu)) : D("", !0)])
					]))), 128)),
					k("tr", Lu, [
						k("td", null, "Total " + R(e.label.toLowerCase()), 1),
						(P(), O(s, null, L(r, (t, n) => k("td", {
							key: t,
							class: "acc-num"
						}, R(z(J)(_(n, e.type))), 1)), 64)),
						k("td", Ru, R(z(J)(e.rows.reduce((e, t) => e + g(t), 0))), 1),
						t[17] ||= k("td", { class: "acc-noprint" }, null, -1)
					])
				], 64))), 128))])], 512)]),
				z(W).can.manage ? (P(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-primary acc-noprint",
					style: { "margin-top": "16px" },
					disabled: p.value,
					onClick: b
				}, R(p.value ? "Saving..." : "Save budget"), 9, zu)) : D("", !0)
			])
		]));
	}
}, Vu = { class: "acc-row" }, Hu = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "220px"
	}
}, Uu = ["label"], Wu = ["value"], Gu = {
	key: 0,
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "200px"
	}
}, Ku = ["value"], qu = {
	key: 1,
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "280px"
	}
}, Ju = {
	key: 2,
	class: "acc-field",
	style: { width: "150px" }
}, Yu = {
	class: "acc-field",
	style: { width: "150px" }
}, Xu = ["disabled"], Zu = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Qu = { class: "acc-head" }, $u = { class: "acc-muted acc-small" }, ed = { class: "acc-row acc-noprint" }, td = {
	key: 0,
	class: "acc-table-wrap"
}, nd = { class: "acc-table" }, rd = ["onClick"], id = { class: "acc-num" }, ad = { class: "acc-total" }, od = { class: "acc-num" }, sd = ["onClick"], cd = { class: "acc-num" }, ld = { class: "acc-total" }, ud = ["onClick"], dd = { class: "acc-num" }, fd = { class: "acc-total" }, pd = { class: "acc-num" }, md = { class: "acc-total" }, hd = {
	key: 1,
	class: "acc-table-wrap"
}, gd = { class: "acc-table" }, _d = { class: "acc-group" }, vd = { colspan: "2" }, yd = ["onClick"], bd = { class: "acc-total" }, xd = { class: "acc-num" }, Sd = { class: "acc-total" }, Cd = { class: "acc-num" }, wd = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Td = {
	key: 2,
	class: "acc-table-wrap"
}, Ed = { class: "acc-table" }, Dd = ["onClick"], Od = { class: "acc-num" }, kd = { class: "acc-num" }, Ad = { class: "acc-num" }, jd = { class: "acc-num" }, Md = { class: "acc-num" }, Nd = { key: 0 }, Pd = { class: "acc-num" }, Fd = { class: "acc-num" }, Id = { class: "acc-num" }, Ld = { class: "acc-num" }, Rd = { class: "acc-num" }, zd = {
	key: 3,
	class: "acc-table-wrap"
}, Bd = { class: "acc-table" }, Vd = { class: "acc-num" }, Hd = { class: "acc-num" }, Ud = { class: "acc-group" }, Wd = { class: "acc-num" }, Gd = { style: { "white-space": "nowrap" } }, Kd = ["onClick"], qd = { class: "acc-num" }, Jd = { class: "acc-num" }, Yd = { class: "acc-num" }, Xd = { class: "acc-num" }, Zd = {
	key: 4,
	class: "acc-table-wrap"
}, Qd = { class: "acc-table" }, $d = ["onClick"], ef = { class: "acc-num" }, tf = { class: "acc-num" }, nf = { class: "acc-num" }, rf = { class: "acc-num" }, af = { key: 0 }, of = { class: "acc-num" }, sf = { class: "acc-num" }, cf = { class: "acc-num" }, lf = { class: "acc-num" }, uf = { class: "acc-num" }, df = {
	class: "acc-small acc-muted",
	style: { margin: "8px 0 0" }
}, ff = { class: "acc-table-wrap" }, pf = { class: "acc-table" }, mf = ["onClick"], hf = { class: "acc-num" }, gf = { class: "acc-num" }, _f = { class: "acc-num" }, vf = { class: "acc-table-wrap" }, yf = { class: "acc-table" }, bf = { class: "acc-num" }, xf = { class: "acc-num" }, Sf = { class: "acc-num" }, Cf = { key: 0 }, wf = { class: "acc-table-wrap" }, Tf = { class: "acc-table" }, Ef = ["onClick"], Df = { class: "acc-num" }, Of = { class: "acc-num" }, kf = { key: 0 }, Af = { class: "acc-num" }, jf = { class: "acc-table-wrap" }, Mf = { class: "acc-table" }, Nf = { class: "acc-num" }, Pf = { class: "acc-tiles" }, Ff = { class: "acc-tile" }, If = { class: "acc-tile" }, Lf = { class: "acc-tile" }, Rf = { class: "acc-table-wrap" }, zf = { class: "acc-table" }, Bf = ["onClick"], Vf = { class: "acc-num" }, Hf = { class: "acc-num" }, Uf = { class: "acc-num" }, Wf = { class: "acc-num" }, Gf = { key: 0 }, Kf = { class: "acc-table-wrap" }, qf = { class: "acc-table" }, Jf = { class: "acc-num" }, Yf = { class: "acc-num" }, Xf = { class: "acc-num" }, Zf = {
	key: 8,
	class: "acc-table-wrap"
}, Qf = { class: "acc-table" }, $f = { class: "acc-num" }, ep = { class: "acc-num" }, tp = { class: "acc-total" }, np = { class: "acc-num" }, rp = {
	key: 9,
	class: "acc-table-wrap"
}, ip = { class: "acc-table" }, ap = { class: "acc-group" }, op = { colspan: "5" }, sp = ["onClick"], cp = { class: "acc-num" }, lp = { class: "acc-num" }, up = { class: "acc-num" }, dp = { class: "acc-total" }, fp = { class: "acc-num" }, pp = { class: "acc-num" }, mp = { key: 0 }, hp = { class: "acc-num" }, gp = { class: "acc-num" }, _p = { class: "acc-num" }, vp = {
	key: 10,
	class: "acc-table-wrap"
}, yp = { class: "acc-table" }, bp = { class: "acc-group" }, xp = { class: "acc-num" }, Sp = { class: "acc-num" }, Cp = { class: "acc-num" }, wp = { style: { "padding-left": "28px" } }, Tp = { class: "acc-num" }, Ep = { class: "acc-num" }, Dp = { key: 0 }, Op = { class: "acc-num" }, kp = { class: "acc-num" }, Ap = { class: "acc-num" }, jp = {
	key: 11,
	class: "acc-table-wrap"
}, Mp = { class: "acc-table" }, Np = { class: "acc-group" }, Pp = { style: { "white-space": "nowrap" } }, Fp = ["onClick"], Ip = { colspan: "5" }, Lp = { class: "acc-num" }, Rp = { class: "acc-num" }, zp = { key: 0 }, Bp = { class: "acc-num" }, Vp = { class: "acc-num" }, Hp = {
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
		], n = [...new Set(t.map((e) => e.group))], r = F({
			name: "profit-loss",
			from: Tn(),
			to: W.today,
			account_id: null,
			party: null
		}), i = I(null), a = I(""), o = I(""), c = I(!1), l = I(null), u = T(() => t.find((e) => e.name === r.name)), d = (e) => u.value.needs.includes(e), f = T(() => W.accounts.filter((e) => !u.value.kinds || u.value.kinds.includes(e.kind)));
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
			let e = await G(`report/${u.value.endpoint || r.name}`, {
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
		return N(() => {
			W.openReport ? (h(W.openReport), W.openReport = null) : m();
		}), dn(() => W.openReport, (e) => {
			e && (h(e), W.openReport = null);
		}), (e, u) => (P(), O("div", null, [k("form", {
			class: "acc-card acc-noprint",
			onSubmit: U(m, ["prevent"])
		}, [k("div", Vu, [
			k("label", Hu, [u[6] ||= k("span", null, "Report", -1), H(k("select", {
				"onUpdate:modelValue": u[0] ||= (e) => r.name = e,
				class: "acc-select",
				onChange: p
			}, [(P(), O(s, null, L(n, (e) => k("optgroup", {
				key: e,
				label: e
			}, [(P(!0), O(s, null, L(t.filter((t) => t.group === e), (e) => (P(), O("option", {
				key: e.name,
				value: e.name
			}, R(e.label), 9, Wu))), 128))], 8, Uu)), 64))], 544), [[B, r.name]])]),
			d("account") ? (P(), O("label", Gu, [u[7] ||= k("span", null, "Account", -1), H(k("select", {
				"onUpdate:modelValue": u[1] ||= (e) => r.account_id = e,
				class: "acc-select"
			}, [(P(!0), O(s, null, L(f.value, (e) => (P(), O("option", {
				key: e.id,
				value: e.id
			}, R(z(Y)(e)), 9, Ku))), 128))], 512), [[B, r.account_id]])])) : D("", !0),
			d("party") ? (P(), O("div", qu, [u[8] ||= k("span", null, "Party", -1), j(lr, {
				modelValue: r.party,
				"onUpdate:modelValue": u[2] ||= (e) => r.party = e
			}, null, 8, ["modelValue"])])) : D("", !0),
			d("range") ? (P(), O("label", Ju, [u[9] ||= k("span", null, "From", -1), H(k("input", {
				"onUpdate:modelValue": u[3] ||= (e) => r.from = e,
				type: "date",
				class: "acc-input"
			}, null, 512), [[V, r.from]])])) : D("", !0),
			k("label", Yu, [k("span", null, R(d("asof") ? "As of" : "To"), 1), H(k("input", {
				"onUpdate:modelValue": u[4] ||= (e) => r.to = e,
				type: "date",
				class: "acc-input",
				required: ""
			}, null, 512), [[V, r.to]])]),
			k("button", {
				type: "submit",
				class: "acc-btn acc-btn-primary",
				disabled: c.value
			}, R(c.value ? "Working..." : "Show"), 9, Xu)
		]), o.value ? (P(), O("p", Zu, R(o.value), 1)) : D("", !0)], 32), i.value ? (P(), O("section", {
			key: 0,
			ref_key: "results",
			ref: l,
			class: "acc-card acc-print"
		}, [
			j($),
			k("div", Qu, [k("div", null, [k("h2", null, R(v.value), 1), k("div", $u, [
				A(R(z(W).organization) + " ", 1),
				i.value.account ? (P(), O(s, { key: 0 }, [A(" · " + R(i.value.account.code) + " " + R(i.value.account.name), 1)], 64)) : D("", !0),
				i.value.party ? (P(), O(s, { key: 1 }, [A(" · " + R(i.value.party.name), 1)], 64)) : D("", !0),
				A(" · " + R(y.value), 1)
			])]), k("div", ed, [k("button", {
				type: "button",
				class: "acc-btn acc-btn-small",
				onClick: x
			}, "Print"), k("button", {
				type: "button",
				class: "acc-btn acc-btn-small",
				onClick: u[5] ||= (e) => z(Q)(l.value, a.value)
			}, "Export CSV")])]),
			a.value === "profit-loss" ? (P(), O("div", td, [k("table", nd, [k("tbody", null, [
				u[13] ||= k("tr", { class: "acc-group" }, [k("td", { colspan: "2" }, "Income")], -1),
				(P(!0), O(s, null, L(i.value.income, (e) => (P(), O("tr", { key: e.id }, [k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => g(e.id)
				}, R(e.code) + " " + R(e.name), 9, rd)]), k("td", id, R(z(J)(e.amount)), 1)]))), 128)),
				k("tr", ad, [u[10] ||= k("td", null, "Total income", -1), k("td", od, R(z(J)(i.value.total_income) || "0.00"), 1)]),
				u[14] ||= k("tr", { class: "acc-group" }, [k("td", { colspan: "2" }, "Cost of goods sold")], -1),
				(P(!0), O(s, null, L(i.value.cost, (e) => (P(), O("tr", { key: e.id }, [k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => g(e.id)
				}, R(e.code) + " " + R(e.name), 9, sd)]), k("td", cd, R(z(J)(e.amount)), 1)]))), 128)),
				k("tr", ld, [u[11] ||= k("td", null, "Gross profit", -1), k("td", { class: M(["acc-num", { "acc-neg": i.value.gross_profit < 0 }]) }, R(z(J)(i.value.gross_profit) || "0.00"), 3)]),
				u[15] ||= k("tr", { class: "acc-group" }, [k("td", { colspan: "2" }, "Expenses")], -1),
				(P(!0), O(s, null, L(i.value.expenses, (e) => (P(), O("tr", { key: e.id }, [k("td", null, [k("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => g(e.id)
				}, R(e.code) + " " + R(e.name), 9, ud)]), k("td", dd, R(z(J)(e.amount)), 1)]))), 128)),
				k("tr", fd, [u[12] ||= k("td", null, "Total expenses", -1), k("td", pd, R(z(J)(i.value.total_expenses) || "0.00"), 1)]),
				k("tr", md, [k("td", null, R(i.value.net_profit < 0 ? "Net loss" : "Net profit"), 1), k("td", { class: M(["acc-num", i.value.net_profit < 0 ? "acc-neg" : "acc-pos"]) }, R(z(J)(Math.abs(i.value.net_profit)) || "0.00"), 3)])
			])])])) : a.value === "balance-sheet" ? (P(), O("div", hd, [k("table", gd, [k("tbody", null, [(P(!0), O(s, null, L([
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
			], ([e, t, n]) => (P(), O(s, { key: e }, [
				k("tr", _d, [k("td", vd, R(e), 1)]),
				(P(!0), O(s, null, L(t, (e) => (P(), O("tr", { key: e.name }, [k("td", null, [e.id ? (P(), O("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => g(e.id)
				}, R(e.code) + " " + R(e.name), 9, yd)) : (P(), O(s, { key: 1 }, [A(R(e.name), 1)], 64))]), k("td", { class: M(["acc-num", { "acc-neg": e.amount < 0 }]) }, R(z(J)(e.amount)), 3)]))), 128)),
				k("tr", bd, [k("td", null, "Total " + R(e.toLowerCase()), 1), k("td", xd, R(z(J)(n) || "0.00"), 1)])
			], 64))), 128)), k("tr", Sd, [u[16] ||= k("td", null, "Liabilities plus equity", -1), k("td", Cd, R(z(J)(i.value.total_liabilities + i.value.total_equity) || "0.00"), 1)])])]), i.value.balanced ? D("", !0) : (P(), O("p", wd, "The two sides do not match. Check for a voucher posted outside Accounts."))])) : a.value === "trial-balance" ? (P(), O("div", Td, [k("table", Ed, [
				u[19] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Code"),
					k("th", null, "Account"),
					k("th", { class: "acc-num" }, "Opening"),
					k("th", { class: "acc-num" }, "Debit"),
					k("th", { class: "acc-num" }, "Credit"),
					k("th", { class: "acc-num" }, "Closing debit"),
					k("th", { class: "acc-num" }, "Closing credit")
				])], -1),
				k("tbody", null, [(P(!0), O(s, null, L(i.value.rows, (e) => (P(), O("tr", { key: e.id }, [
					k("td", null, R(e.code), 1),
					k("td", null, [k("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => g(e.id)
					}, R(e.name), 9, Dd)]),
					k("td", Od, R(z(J)(e.opening)), 1),
					k("td", kd, R(z(J)(e.debit)), 1),
					k("td", Ad, R(z(J)(e.credit)), 1),
					k("td", jd, R(z(J)(e.closing_debit)), 1),
					k("td", Md, R(z(J)(e.closing_credit)), 1)
				]))), 128)), i.value.rows.length ? D("", !0) : (P(), O("tr", Nd, [...u[17] ||= [k("td", {
					colspan: "7",
					class: "acc-muted"
				}, "Nothing posted in this period.", -1)]]))]),
				k("tfoot", null, [k("tr", null, [
					u[18] ||= k("td", { colspan: "2" }, "Total", -1),
					k("td", Pd, R(z(J)(i.value.totals.opening)), 1),
					k("td", Fd, R(z(J)(i.value.totals.debit)), 1),
					k("td", Id, R(z(J)(i.value.totals.credit)), 1),
					k("td", Ld, R(z(J)(i.value.totals.closing_debit)), 1),
					k("td", Rd, R(z(J)(i.value.totals.closing_credit)), 1)
				])])
			])])) : b.value ? (P(), O("div", zd, [k("table", Bd, [
				k("thead", null, [k("tr", null, [
					u[20] ||= k("th", null, "Date", -1),
					u[21] ||= k("th", null, "Voucher", -1),
					u[22] ||= k("th", null, "Type", -1),
					k("th", null, R(a.value === "party-ledger" ? "Account" : "Party"), 1),
					u[23] ||= k("th", null, "Details", -1),
					k("th", Vd, R(a.value === "cash-book" || a.value === "bank-book" ? "Received" : "Debit"), 1),
					k("th", Hd, R(a.value === "cash-book" || a.value === "bank-book" ? "Paid" : "Credit"), 1),
					u[24] ||= k("th", { class: "acc-num" }, "Balance", -1)
				])]),
				k("tbody", null, [k("tr", Ud, [u[25] ||= k("td", { colspan: "7" }, "Opening balance", -1), k("td", Wd, R(z(J)(i.value.opening) || "0.00"), 1)]), (P(!0), O(s, null, L(i.value.rows, (e, t) => (P(), O("tr", { key: t }, [
					k("td", Gd, R(e.date), 1),
					k("td", null, [k("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => z(W).openVoucher = e.voucher_id
					}, R(e.number), 9, Kd)]),
					k("td", null, R(z(Z)(e.type)), 1),
					k("td", null, R(a.value === "party-ledger" ? e.account : e.party), 1),
					k("td", null, R(e.text), 1),
					k("td", qd, R(z(J)(e.debit)), 1),
					k("td", Jd, R(z(J)(e.credit)), 1),
					k("td", { class: M(["acc-num", { "acc-neg": e.balance < 0 }]) }, R(z(J)(e.balance) || "0.00"), 3)
				]))), 128))]),
				k("tfoot", null, [k("tr", null, [
					u[26] ||= k("td", { colspan: "5" }, "Closing balance", -1),
					k("td", Yd, R(z(J)(i.value.debit)), 1),
					k("td", Xd, R(z(J)(i.value.credit)), 1),
					k("td", { class: M(["acc-num", { "acc-neg": i.value.closing < 0 }]) }, R(z(J)(i.value.closing) || "0.00"), 3)
				])])
			]), u[27] ||= k("p", {
				class: "acc-small acc-muted",
				style: { margin: "8px 0 0" }
			}, " A positive balance is a debit balance (money you hold or are owed); a negative one is a credit balance (money you owe). ", -1)])) : a.value === "receivables" || a.value === "payables" ? (P(), O("div", Zd, [k("table", Qd, [
				k("thead", null, [k("tr", null, [
					k("th", null, R(a.value === "receivables" ? "Customer" : "Supplier"), 1),
					u[28] ||= k("th", { class: "acc-num" }, "0-30 days", -1),
					u[29] ||= k("th", { class: "acc-num" }, "31-60", -1),
					u[30] ||= k("th", { class: "acc-num" }, "61-90", -1),
					u[31] ||= k("th", { class: "acc-num" }, "Over 90", -1),
					u[32] ||= k("th", { class: "acc-num" }, "Balance", -1)
				])]),
				k("tbody", null, [(P(!0), O(s, null, L(i.value.rows, (e, t) => (P(), O("tr", { key: t }, [
					k("td", null, [e.id ? (P(), O("button", {
						key: 0,
						type: "button",
						class: "acc-link",
						onClick: (t) => _(e)
					}, R(e.name), 9, $d)) : (P(), O(s, { key: 1 }, [A(R(e.name), 1)], 64))]),
					k("td", ef, R(z(J)(e.b0)), 1),
					k("td", tf, R(z(J)(e.b30)), 1),
					k("td", nf, R(z(J)(e.b60)), 1),
					k("td", rf, R(z(J)(e.b90)), 1),
					k("td", { class: M(["acc-num", { "acc-neg": e.balance < 0 }]) }, R(z(J)(e.balance)), 3)
				]))), 128)), i.value.rows.length ? D("", !0) : (P(), O("tr", af, [...u[33] ||= [k("td", {
					colspan: "6",
					class: "acc-muted"
				}, "Nothing outstanding.", -1)]]))]),
				k("tfoot", null, [k("tr", null, [
					u[34] ||= k("td", null, "Total", -1),
					k("td", of, R(z(J)(i.value.totals.b0)), 1),
					k("td", sf, R(z(J)(i.value.totals.b30)), 1),
					k("td", cf, R(z(J)(i.value.totals.b60)), 1),
					k("td", lf, R(z(J)(i.value.totals.b90)), 1),
					k("td", uf, R(z(J)(i.value.totals.balance) || "0.00"), 1)
				])])
			]), k("p", df, " A negative balance is an advance: " + R(a.value === "receivables" ? "the customer paid more than billed" : "you paid more than billed") + ". ", 1)])) : a.value === "cash-bank" ? (P(), O(s, { key: 5 }, [
				k("div", ff, [k("table", pf, [u[35] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Account"),
					k("th", { class: "acc-num" }, "Opening"),
					k("th", { class: "acc-num" }, "Received"),
					k("th", { class: "acc-num" }, "Paid"),
					k("th", { class: "acc-num" }, "Closing")
				])], -1), k("tbody", null, [(P(!0), O(s, null, L(i.value.accounts, (e) => (P(), O("tr", { key: e.id }, [
					k("td", null, [k("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => g(e.id)
					}, R(e.code) + " " + R(e.name), 9, mf)]),
					k("td", hf, R(z(J)(e.opening) || "0.00"), 1),
					k("td", gf, R(z(J)(e.received)), 1),
					k("td", _f, R(z(J)(e.paid)), 1),
					k("td", { class: M(["acc-num", { "acc-neg": e.closing < 0 }]) }, R(z(J)(e.closing) || "0.00"), 3)
				]))), 128))])])]),
				u[38] ||= k("h3", null, "Day by day (all cash and bank accounts)", -1),
				k("div", vf, [k("table", yf, [u[37] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Date"),
					k("th", { class: "acc-num" }, "Opening"),
					k("th", { class: "acc-num" }, "Received"),
					k("th", { class: "acc-num" }, "Paid"),
					k("th", { class: "acc-num" }, "Closing")
				])], -1), k("tbody", null, [(P(!0), O(s, null, L(i.value.days, (e) => (P(), O("tr", { key: e.date }, [
					k("td", null, R(e.date), 1),
					k("td", bf, R(z(J)(e.opening) || "0.00"), 1),
					k("td", xf, R(z(J)(e.received)), 1),
					k("td", Sf, R(z(J)(e.paid)), 1),
					k("td", { class: M(["acc-num", { "acc-neg": e.closing < 0 }]) }, R(z(J)(e.closing) || "0.00"), 3)
				]))), 128)), i.value.days.length ? D("", !0) : (P(), O("tr", Cf, [...u[36] ||= [k("td", {
					colspan: "5",
					class: "acc-muted"
				}, "No cash or bank movement in this period.", -1)]]))])])])
			], 64)) : a.value === "income" || a.value === "expenses" ? (P(), O(s, { key: 6 }, [
				k("div", wf, [k("table", Tf, [
					u[42] ||= k("thead", null, [k("tr", null, [
						k("th", null, "Account"),
						k("th", { class: "acc-num" }, "Amount"),
						k("th", { class: "acc-num" }, "Share")
					])], -1),
					k("tbody", null, [(P(!0), O(s, null, L(i.value.rows, (e) => (P(), O("tr", { key: e.id }, [
						k("td", null, [k("button", {
							type: "button",
							class: "acc-link",
							onClick: (t) => g(e.id)
						}, R(e.code) + " " + R(e.name), 9, Ef)]),
						k("td", Df, R(z(J)(e.amount)), 1),
						k("td", Of, R(i.value.total ? `${Math.round(e.amount / i.value.total * 100)}%` : ""), 1)
					]))), 128)), i.value.rows.length ? D("", !0) : (P(), O("tr", kf, [...u[39] ||= [k("td", {
						colspan: "3",
						class: "acc-muted"
					}, "Nothing in this period.", -1)]]))]),
					k("tfoot", null, [k("tr", null, [
						u[40] ||= k("td", null, "Total", -1),
						k("td", Af, R(z(J)(i.value.total) || "0.00"), 1),
						u[41] ||= k("td", null, null, -1)
					])])
				])]),
				u[44] ||= k("h3", null, "By month", -1),
				k("div", jf, [k("table", Mf, [u[43] ||= k("thead", null, [k("tr", null, [k("th", null, "Month"), k("th", { class: "acc-num" }, "Amount")])], -1), k("tbody", null, [(P(!0), O(s, null, L(i.value.months, (e) => (P(), O("tr", { key: e.month }, [k("td", null, R(e.month), 1), k("td", Nf, R(z(J)(e.amount)), 1)]))), 128))])])])
			], 64)) : a.value === "sales" || a.value === "purchases" ? (P(), O(s, { key: 7 }, [
				k("div", Pf, [
					k("div", Ff, [k("span", null, R(a.value === "sales" ? "Sales" : "Purchases") + " (" + R(i.value.count) + ")", 1), k("strong", null, R(z(q)(i.value.gross)), 1)]),
					k("div", If, [u[45] ||= k("span", null, "Returns", -1), k("strong", null, R(z(q)(i.value.returns)), 1)]),
					k("div", Lf, [u[46] ||= k("span", null, "Net", -1), k("strong", null, R(z(q)(i.value.net)), 1)])
				]),
				k("h3", null, "By " + R(a.value === "sales" ? "customer" : "supplier"), 1),
				k("div", Rf, [k("table", zf, [k("thead", null, [k("tr", null, [
					k("th", null, R(a.value === "sales" ? "Customer" : "Supplier"), 1),
					u[47] ||= k("th", { class: "acc-num" }, "Bills", -1),
					u[48] ||= k("th", { class: "acc-num" }, "Amount", -1),
					u[49] ||= k("th", { class: "acc-num" }, "Returns", -1),
					u[50] ||= k("th", { class: "acc-num" }, "Net", -1)
				])]), k("tbody", null, [(P(!0), O(s, null, L(i.value.rows, (e, t) => (P(), O("tr", { key: t }, [
					k("td", null, [e.id ? (P(), O("button", {
						key: 0,
						type: "button",
						class: "acc-link",
						onClick: (t) => _(e)
					}, R(e.name), 9, Bf)) : (P(), O(s, { key: 1 }, [A(R(e.name), 1)], 64))]),
					k("td", Vf, R(e.count), 1),
					k("td", Hf, R(z(J)(e.gross)), 1),
					k("td", Uf, R(z(J)(e.returns)), 1),
					k("td", Wf, R(z(J)(e.net)), 1)
				]))), 128)), i.value.rows.length ? D("", !0) : (P(), O("tr", Gf, [...u[51] ||= [k("td", {
					colspan: "5",
					class: "acc-muted"
				}, "Nothing in this period.", -1)]]))])])]),
				u[53] ||= k("h3", null, "By day", -1),
				k("div", Kf, [k("table", qf, [u[52] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Date"),
					k("th", { class: "acc-num" }, "Amount"),
					k("th", { class: "acc-num" }, "Returns"),
					k("th", { class: "acc-num" }, "Net")
				])], -1), k("tbody", null, [(P(!0), O(s, null, L(i.value.days, (e) => (P(), O("tr", { key: e.date }, [
					k("td", null, R(e.date), 1),
					k("td", Jf, R(z(J)(e.gross)), 1),
					k("td", Yf, R(z(J)(e.returns)), 1),
					k("td", Xf, R(z(J)(e.net)), 1)
				]))), 128))])])])
			], 64)) : a.value === "tax" ? (P(), O("div", Zf, [k("table", Qf, [k("tbody", null, [
				k("tr", null, [u[54] ||= k("td", null, "Tax charged on sales", -1), k("td", $f, R(z(J)(i.value.output) || "0.00"), 1)]),
				k("tr", null, [u[55] ||= k("td", null, "Tax paid on purchases", -1), k("td", ep, R(z(J)(i.value.input) || "0.00"), 1)]),
				k("tr", tp, [k("td", null, R(i.value.payable < 0 ? "Refundable" : "Payable"), 1), k("td", np, R(z(J)(Math.abs(i.value.payable)) || "0.00"), 1)])
			])])])) : a.value === "budget" ? (P(), O("div", rp, [k("table", ip, [
				u[61] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Account"),
					k("th", { class: "acc-num" }, "Budget"),
					k("th", { class: "acc-num" }, "Actual"),
					k("th", { class: "acc-num" }, "Better or worse"),
					k("th", { class: "acc-num" }, "Used")
				])], -1),
				k("tbody", null, [(P(), O(s, null, L(["income", "expense"], (e) => (P(), O(s, { key: e }, [
					k("tr", ap, [k("td", op, R(e === "income" ? "Income" : "Costs and expenses"), 1)]),
					(P(!0), O(s, null, L(i.value.rows.filter((t) => t.type === e), (e) => (P(), O("tr", { key: e.id }, [
						k("td", null, [k("button", {
							type: "button",
							class: "acc-link",
							onClick: (t) => g(e.id)
						}, R(e.code) + " " + R(e.name), 9, sp)]),
						k("td", cp, R(z(J)(e.budget)), 1),
						k("td", lp, R(z(J)(e.actual)), 1),
						k("td", { class: M(["acc-num", e.variance < 0 ? "acc-neg" : "acc-pos"]) }, R(z(J)(e.variance)), 3),
						k("td", up, R(e.used === null ? "" : `${e.used}%`), 1)
					]))), 128)),
					k("tr", dp, [
						k("td", null, "Total " + R(e === "income" ? "income" : "costs and expenses"), 1),
						k("td", fp, R(z(J)(i.value[`${e}_budget`]) || "0.00"), 1),
						k("td", pp, R(z(J)(i.value[`${e}_actual`]) || "0.00"), 1),
						u[56] ||= k("td", null, null, -1),
						u[57] ||= k("td", null, null, -1)
					])
				], 64))), 64)), i.value.rows.length ? D("", !0) : (P(), O("tr", mp, [...u[58] ||= [k("td", {
					colspan: "5",
					class: "acc-muted"
				}, "No budget and nothing posted in this period.", -1)]]))]),
				k("tfoot", null, [k("tr", null, [
					u[59] ||= k("td", null, "Profit", -1),
					k("td", hp, R(z(J)(i.value.profit_budget) || "0.00"), 1),
					k("td", gp, R(z(J)(i.value.profit_actual) || "0.00"), 1),
					k("td", _p, R(z(J)(i.value.profit_actual - i.value.profit_budget)), 1),
					u[60] ||= k("td", null, null, -1)
				])])
			])])) : a.value === "cost-centres" ? (P(), O("div", vp, [k("table", yp, [
				u[65] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Cost centre"),
					k("th", { class: "acc-num" }, "Income"),
					k("th", { class: "acc-num" }, "Costs and expenses"),
					k("th", { class: "acc-num" }, "Net")
				])], -1),
				k("tbody", null, [(P(!0), O(s, null, L(i.value.rows, (e, t) => (P(), O(s, { key: t }, [k("tr", bp, [
					k("td", null, R(e.code) + " " + R(e.name), 1),
					k("td", xp, R(z(J)(e.income)), 1),
					k("td", Sp, R(z(J)(e.expense)), 1),
					k("td", Cp, R(z(J)(e.net)), 1)
				]), (P(!0), O(s, null, L(e.accounts, (e) => (P(), O("tr", { key: `${t}-${e.id}` }, [
					k("td", wp, R(e.code) + " " + R(e.name), 1),
					k("td", Tp, R(e.type === "income" ? z(J)(e.amount) : ""), 1),
					k("td", Ep, R(e.type === "expense" ? z(J)(e.amount) : ""), 1),
					u[62] ||= k("td", null, null, -1)
				]))), 128))], 64))), 128)), i.value.rows.length ? D("", !0) : (P(), O("tr", Dp, [...u[63] ||= [k("td", {
					colspan: "4",
					class: "acc-muted"
				}, "Nothing posted in this period.", -1)]]))]),
				k("tfoot", null, [k("tr", null, [
					u[64] ||= k("td", null, "Total", -1),
					k("td", Op, R(z(J)(i.value.total_income) || "0.00"), 1),
					k("td", kp, R(z(J)(i.value.total_expense) || "0.00"), 1),
					k("td", Ap, R(z(J)(i.value.total_net) || "0.00"), 1)
				])])
			])])) : a.value === "day-book" ? (P(), O("div", jp, [k("table", Mp, [
				u[70] ||= k("thead", null, [k("tr", null, [
					k("th", null, "Date"),
					k("th", null, "Voucher"),
					k("th", null, "Account"),
					k("th", null, "Party"),
					k("th", null, "Details"),
					k("th", { class: "acc-num" }, "Debit"),
					k("th", { class: "acc-num" }, "Credit")
				])], -1),
				k("tbody", null, [(P(!0), O(s, null, L(i.value.rows, (e) => (P(), O(s, { key: e.id }, [k("tr", Np, [
					k("td", Pp, R(e.date), 1),
					k("td", null, [k("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => z(W).openVoucher = e.id
					}, R(e.number), 9, Fp)]),
					k("td", Ip, [A(R(z(Z)(e.type)), 1), e.narration ? (P(), O(s, { key: 0 }, [A(" · " + R(e.narration), 1)], 64)) : D("", !0)])
				]), (P(!0), O(s, null, L(e.lines, (t, n) => (P(), O("tr", { key: `${e.id}-${n}` }, [
					u[66] ||= k("td", null, null, -1),
					u[67] ||= k("td", null, null, -1),
					k("td", null, R(t.account), 1),
					k("td", null, R(t.party), 1),
					k("td", null, R(t.memo), 1),
					k("td", Lp, R(z(J)(t.debit)), 1),
					k("td", Rp, R(z(J)(t.credit)), 1)
				]))), 128))], 64))), 128)), i.value.rows.length ? D("", !0) : (P(), O("tr", zp, [...u[68] ||= [k("td", {
					colspan: "7",
					class: "acc-muted"
				}, "Nothing posted in this period.", -1)]]))]),
				k("tfoot", null, [k("tr", null, [
					u[69] ||= k("td", { colspan: "5" }, "Total", -1),
					k("td", Bp, R(z(J)(i.value.total)), 1),
					k("td", Vp, R(z(J)(i.value.total)), 1)
				])])
			])])) : D("", !0),
			j($, { part: "bottom" })
		], 512)) : D("", !0)]));
	}
}, Up = { class: "acc-grid" }, Wp = { class: "acc-field" }, Gp = { class: "acc-field" }, Kp = ["value"], qp = { class: "acc-field" }, Jp = ["value"], Yp = { class: "acc-field" }, Xp = ["value"], Zp = ["onUpdate:modelValue"], Qp = { class: "acc-card" }, $p = ["disabled"], em = ["disabled"], tm = {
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
		], r = F({
			lock_date: W.settings.lock_date || "",
			fiscal_start_month: W.settings.fiscal_start_month || 7,
			auto: { ...W.settings.auto },
			cash_account_id: W.settings.cash_account_id || null,
			bank_account_id: W.settings.bank_account_id || null
		}), i = I(null), a = I(""), o = (e, t) => {
			i.value = {
				ok: e,
				text: t
			};
		};
		async function c() {
			let e = await K("settings", {
				...r,
				lock_date: r.lock_date || null
			});
			e.ok ? (W.settings = e.data.settings, o(!0, "Settings saved.")) : o(!1, e.error);
		}
		async function l() {
			a.value = "sync";
			let e = await K("sync");
			if (a.value = "", !e.ok) {
				o(!1, e.error);
				return;
			}
			let t = e.data.read;
			o(!0, `Checked ${t.order} sales, ${t.payment} payments, ${t.purchase_order} purchase orders, ${t.return} returns and ${t.adjustment} stock adjustments. Their vouchers are up to date.`);
		}
		async function u() {
			a.value = "stock";
			let e = await K("opening-stock");
			a.value = "", e.ok ? o(!0, e.data.posted ? `Inventory account changed by ${q(e.data.difference)} to match stock worth ${q(e.data.stock_value)}.` : `Inventory already matches the stock value of ${q(e.data.stock_value)}.`) : o(!1, e.error);
		}
		return (e, o) => (P(), O("div", null, [
			i.value ? (P(), O("p", {
				key: 0,
				class: M(["acc-message", i.value.ok ? "acc-message-ok" : "acc-message-bad"])
			}, R(i.value.text), 3)) : D("", !0),
			k("form", {
				class: "acc-card",
				onSubmit: U(c, ["prevent"])
			}, [
				o[10] ||= k("h2", null, "Books", -1),
				k("div", Up, [
					k("label", Wp, [o[4] ||= k("span", null, "Books closed up to (nothing can be posted or voided on or before this date)", -1), H(k("input", {
						"onUpdate:modelValue": o[0] ||= (e) => r.lock_date = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[V, r.lock_date]])]),
					k("label", Gp, [o[5] ||= k("span", null, "Financial year starts in", -1), H(k("select", {
						"onUpdate:modelValue": o[1] ||= (e) => r.fiscal_start_month = e,
						class: "acc-select"
					}, [(P(), O(s, null, L(t, (e, t) => k("option", {
						key: e,
						value: t + 1
					}, R(e), 9, Kp)), 64))], 512), [[
						B,
						r.fiscal_start_month,
						void 0,
						{ number: !0 }
					]])]),
					k("label", qp, [o[7] ||= k("span", null, "Cash sales go into", -1), H(k("select", {
						"onUpdate:modelValue": o[2] ||= (e) => r.cash_account_id = e,
						class: "acc-select"
					}, [o[6] ||= k("option", { value: null }, "Cash in hand (default)", -1), (P(!0), O(s, null, L(z(X)((e) => e.kind === "cash"), (e) => (P(), O("option", {
						key: e.id,
						value: e.id
					}, R(z(Y)(e)), 9, Jp))), 128))], 512), [[B, r.cash_account_id]])]),
					k("label", Yp, [o[9] ||= k("span", null, "Card, transfer and cheque payments go into", -1), H(k("select", {
						"onUpdate:modelValue": o[3] ||= (e) => r.bank_account_id = e,
						class: "acc-select"
					}, [o[8] ||= k("option", { value: null }, "Bank account (default)", -1), (P(!0), O(s, null, L(z(X)((e) => e.kind === "bank"), (e) => (P(), O("option", {
						key: e.id,
						value: e.id
					}, R(z(Y)(e)), 9, Xp))), 128))], 512), [[B, r.bank_account_id]])])
				]),
				o[11] ||= k("h3", null, "Post automatically", -1),
				(P(), O(s, null, L(n, ([e, t]) => k("label", {
					key: e,
					style: {
						display: "flex",
						gap: "8px",
						"align-items": "center",
						"margin-top": "6px"
					}
				}, [H(k("input", {
					"onUpdate:modelValue": (t) => r.auto[e] = t,
					type: "checkbox"
				}, null, 8, Zp), [[an, r.auto[e]]]), k("span", null, R(t), 1)])), 64)),
				o[12] ||= k("div", {
					class: "acc-row",
					style: { "margin-top": "16px" }
				}, [k("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Save settings")], -1)
			], 32),
			k("section", Qp, [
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
				}, R(a.value === "sync" ? "Working..." : "Post missing vouchers"), 9, $p),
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
				}, R(a.value === "stock" ? "Working..." : "Match inventory to stock value"), 9, em)
			])
		]));
	}
}, nm = { class: "acc-dialog acc-print" }, rm = {
	key: 0,
	class: "acc-message acc-message-bad"
}, im = {
	key: 1,
	class: "acc-muted"
}, am = { class: "acc-head" }, om = { class: "acc-badge" }, sm = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, cm = { class: "acc-grid" }, lm = { key: 0 }, um = { key: 1 }, dm = { key: 2 }, fm = {
	key: 0,
	style: { margin: "12px 0 0" }
}, pm = {
	key: 1,
	class: "acc-message acc-message-bad"
}, mm = {
	class: "acc-table-wrap",
	style: { "margin-top": "12px" }
}, hm = { class: "acc-table" }, gm = { key: 0 }, _m = {
	key: 1,
	class: "acc-num"
}, vm = { key: 0 }, ym = {
	key: 1,
	class: "acc-num"
}, bm = { class: "acc-num" }, xm = { class: "acc-num" }, Sm = ["colspan"], Cm = { class: "acc-num" }, wm = { class: "acc-num" }, Tm = {
	key: 2,
	class: "acc-muted acc-small",
	style: { "margin-top": "12px" }
}, Em = {
	key: 3,
	class: "acc-noprint",
	style: { "margin-top": "16px" }
}, Dm = {
	key: 1,
	class: "acc-row"
}, Om = {
	class: "acc-field",
	style: { flex: "1" }
}, km = {
	__name: "VoucherDialog",
	setup(e) {
		let t = I(null), n = I(""), r = I(""), i = I(!1), a = T(() => (t.value?.lines || []).some((e) => e.cost_centre_id));
		async function o() {
			t.value = null, n.value = "";
			let e = await G(`vouchers/${W.openVoucher}`);
			e.ok ? t.value = e.data : n.value = e.error;
		}
		async function c() {
			if (!r.value.trim()) {
				n.value = "Write the reason for voiding.";
				return;
			}
			let e = await K(`vouchers/${t.value.id}/void`, { reason: r.value });
			e.ok ? (t.value = e.data.voucher, i.value = !1, r.value = "", n.value = "", W.voucherChanged = Date.now()) : n.value = e.error;
		}
		function l() {
			W.openVoucher = null;
		}
		let u = () => window.print();
		return N(o), dn(() => W.openVoucher, (e) => e && o()), (e, o) => (P(), O("div", {
			class: "acc-overlay",
			role: "dialog",
			"aria-modal": "true",
			onClick: U(l, ["self"])
		}, [k("div", nm, [
			j($),
			n.value ? (P(), O("p", rm, R(n.value), 1)) : D("", !0),
			!t.value && !n.value ? (P(), O("p", im, "Loading...")) : D("", !0),
			t.value ? (P(), O(s, { key: 2 }, [
				k("div", am, [k("h2", null, [
					A(R(t.value.number) + " ", 1),
					k("span", om, R(z(Z)(t.value.type)), 1),
					t.value.status === "void" ? (P(), O("span", sm, "Void")) : D("", !0)
				]), k("div", { class: "acc-row acc-noprint" }, [k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: u
				}, "Print"), k("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: l
				}, "Close")])]),
				k("div", cm, [
					k("div", null, [
						o[3] ||= k("span", { class: "acc-muted acc-small" }, "Date", -1),
						o[4] ||= k("br", null, null, -1),
						A(R(t.value.date), 1)
					]),
					k("div", null, [
						o[5] ||= k("span", { class: "acc-muted acc-small" }, "Amount", -1),
						o[6] ||= k("br", null, null, -1),
						A(R(z(q)(t.value.amount)), 1)
					]),
					t.value.payee ? (P(), O("div", lm, [
						o[7] ||= k("span", { class: "acc-muted acc-small" }, "Party", -1),
						o[8] ||= k("br", null, null, -1),
						A(R(t.value.payee), 1)
					])) : D("", !0),
					t.value.reference ? (P(), O("div", um, [
						o[9] ||= k("span", { class: "acc-muted acc-small" }, "Reference", -1),
						o[10] ||= k("br", null, null, -1),
						A(R(t.value.reference), 1)
					])) : D("", !0),
					t.value.currency ? (P(), O("div", dm, [
						o[11] ||= k("span", { class: "acc-muted acc-small" }, "Entered in", -1),
						o[12] ||= k("br", null, null, -1),
						A(R(t.value.currency) + " at " + R(t.value.rate), 1)
					])) : D("", !0)
				]),
				t.value.narration ? (P(), O("p", fm, R(t.value.narration), 1)) : D("", !0),
				t.value.void_reason ? (P(), O("p", pm, "Void: " + R(t.value.void_reason), 1)) : D("", !0),
				k("div", mm, [k("table", hm, [
					k("thead", null, [k("tr", null, [
						o[13] ||= k("th", null, "Account", -1),
						o[14] ||= k("th", null, "Party", -1),
						o[15] ||= k("th", null, "Note", -1),
						a.value ? (P(), O("th", gm, "Cost centre")) : D("", !0),
						t.value.currency ? (P(), O("th", _m, R(t.value.currency), 1)) : D("", !0),
						o[16] ||= k("th", { class: "acc-num" }, "Debit", -1),
						o[17] ||= k("th", { class: "acc-num" }, "Credit", -1)
					])]),
					k("tbody", null, [(P(!0), O(s, null, L(t.value.lines, (e, n) => (P(), O("tr", { key: n }, [
						k("td", null, R(e.account), 1),
						k("td", null, R(e.party), 1),
						k("td", null, R(e.memo), 1),
						a.value ? (P(), O("td", vm, R(e.cost_centre), 1)) : D("", !0),
						t.value.currency ? (P(), O("td", ym, R(z(J)(e.fc_debit || e.fc_credit)), 1)) : D("", !0),
						k("td", bm, R(z(J)(e.debit)), 1),
						k("td", xm, R(z(J)(e.credit)), 1)
					]))), 128))]),
					k("tfoot", null, [k("tr", null, [
						k("td", { colspan: 3 + +!!a.value + +!!t.value.currency }, "Total", 8, Sm),
						k("td", Cm, R(z(J)(t.value.amount)), 1),
						k("td", wm, R(z(J)(t.value.amount)), 1)
					])])
				])]),
				t.value.source_type ? (P(), O("p", Tm, " This voucher belongs to another record (a sale, purchase, asset, cheque, payslip or purchase return) and follows it. Change or cancel that record instead. ")) : z(W).can.manage && t.value.status === "posted" ? (P(), O("div", Em, [i.value ? (P(), O("div", Dm, [
					k("label", Om, [o[18] ||= k("span", null, "Reason for voiding", -1), H(k("input", {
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
				])) : (P(), O("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-danger acc-btn-small",
					onClick: o[0] ||= (e) => i.value = !0
				}, " Void this voucher "))])) : D("", !0)
			], 64)) : D("", !0),
			j($, { part: "bottom" })
		])]));
	}
}, Am = { class: "acc" }, jm = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Mm = {
	class: "acc-nav",
	"aria-label": "Accounts sections"
}, Nm = ["aria-current", "onClick"], Pm = {
	key: 2,
	class: "acc-muted"
}, Fm = {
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
		W.dataUrl = i.dataUrl, W.actionUrl = i.actionUrl, W.currency = i.currency, W.organization = i.organization;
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
			...W.can.manage ? [{
				name: "settings",
				label: "Settings"
			}] : []
		]), o = I("overview"), c = I("");
		function l() {
			let e = window.location.hash.replace(/^#\/?/, "");
			o.value = a.value.some((t) => t.name === e) ? e : "overview";
		}
		function u(e) {
			o.value = e, window.history.replaceState(null, "", `#${e}`);
		}
		function d(e) {
			W.openReport = e, u("reports");
		}
		return N(async () => {
			let e = await Cn();
			e.ok || (c.value = e.error), l(), window.addEventListener("hashchange", l);
		}), it(() => window.removeEventListener("hashchange", l)), (i, l) => (P(), O(s, null, [j(z(r), { title: e.title }, null, 8, ["title"]), j(z(t), null, {
			default: gn(() => [k("div", Am, [
				j(z(n), {
					title: "Accounts",
					description: "Vouchers, cash and bank, cheques, payroll, budgets, and the books up to the balance sheet."
				}),
				c.value ? (P(), O("p", jm, R(c.value), 1)) : D("", !0),
				z(W).ready ? (P(), O(s, { key: 1 }, [
					k("nav", Mm, [(P(!0), O(s, null, L(a.value, (e) => (P(), O("button", {
						key: e.name,
						type: "button",
						class: M(["acc-tab", { "acc-tab-on": o.value === e.name }]),
						"aria-current": o.value === e.name ? "page" : void 0,
						onClick: (t) => u(e.name)
					}, R(e.label), 11, Nm))), 128))]),
					o.value === "overview" ? (P(), E(nr, {
						key: 0,
						onReport: d,
						onGo: u
					})) : o.value === "vouchers" ? (P(), E(mi, { key: "all" })) : o.value === "expenses" ? (P(), E(mi, {
						key: "expense",
						preset: "expense"
					})) : o.value === "purchase-returns" ? (P(), E(gs, { key: 3 })) : o.value === "cheques" ? (P(), E(lc, { key: 4 })) : o.value === "reconcile" ? (P(), E(Uc, { key: 5 })) : o.value === "payroll" ? (P(), E(uu, { key: 6 })) : o.value === "budgets" ? (P(), E(Bu, {
						key: 7,
						onReport: d
					})) : o.value === "assets" ? (P(), E(Ia, { key: 8 })) : o.value === "employees" ? (P(), E(Mo, {
						key: 9,
						onReport: d
					})) : o.value === "chart" ? (P(), E(Gi, {
						key: 10,
						onReport: d
					})) : o.value === "reports" ? (P(), E(Hp, { key: 11 })) : o.value === "settings" ? (P(), E(tm, { key: 12 })) : D("", !0),
					z(W).openVoucher ? (P(), E(km, { key: 13 })) : D("", !0)
				], 64)) : c.value ? D("", !0) : (P(), O("p", Pm, "Loading..."))
			])]),
			_: 1
		})], 64));
	}
};
// plugins/accounts/ui/src/main.js
function Im(e) {
	e.i18n.addMessages("en", { title: "Accounts" }), e.registerPage("Accounts", Fm);
}
export { Im as default };
