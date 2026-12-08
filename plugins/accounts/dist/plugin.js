var { BaseTransition: e, BaseTransitionPropsValidators: t, Comment: n, DeprecationTypes: r, EffectScope: i, ErrorCodes: a, ErrorTypeStrings: o, Fragment: s, KeepAlive: c, ReactiveEffect: l, Static: u, Suspense: d, Teleport: f, Text: p, TrackOpTypes: m, Transition: h, TransitionGroup: g, TriggerOpTypes: _, VueElement: v, __esModule: y, assertNumber: b, callWithAsyncErrorHandling: x, callWithErrorHandling: S, camelize: ee, capitalize: te, cloneVNode: ne, compatUtils: re, compile: ie, computed: C, createApp: ae, createBlock: w, createCommentVNode: T, createElementBlock: E, createElementVNode: D, createHydrationRenderer: oe, createPropsRestProxy: se, createRenderer: ce, createSSRApp: le, createSlots: ue, createStaticVNode: de, createTextVNode: O, createVNode: k, customRef: fe, defineAsyncComponent: pe, defineComponent: me, defineCustomElement: he, defineEmits: ge, defineExpose: _e, defineModel: ve, defineOptions: ye, defineProps: be, defineSSRCustomElement: xe, defineSlots: Se, devtools: Ce, effect: we, effectScope: Te, getCurrentInstance: Ee, getCurrentScope: De, getCurrentWatcher: Oe, getTransitionRawChildren: ke, guardReactiveProps: Ae, h: je, handleError: Me, hasInjectionContext: Ne, hydrate: Pe, hydrateOnIdle: Fe, hydrateOnInteraction: Ie, hydrateOnMediaQuery: Le, hydrateOnVisible: Re, initCustomFormatter: ze, initDirectivesForSSR: Be, inject: Ve, isMemoSame: He, isProxy: Ue, isReactive: We, isReadonly: Ge, isRef: Ke, isRuntimeOnly: qe, isShallow: Je, isVNode: Ye, markRaw: Xe, mergeDefaults: Ze, mergeModels: Qe, mergeProps: $e, nextTick: et, nodeOps: tt, normalizeClass: A, normalizeProps: nt, normalizeStyle: rt, onActivated: it, onBeforeMount: at, onBeforeUnmount: ot, onBeforeUpdate: st, onDeactivated: ct, onErrorCaptured: lt, onMounted: j, onRenderTracked: ut, onRenderTriggered: dt, onScopeDispose: ft, onServerPrefetch: pt, onUnmounted: mt, onUpdated: ht, onWatcherCleanup: gt, openBlock: M, patchProp: _t, popScopeId: vt, provide: yt, proxyRefs: bt, pushScopeId: xt, queuePostFlushCb: St, reactive: N, readonly: Ct, ref: P, registerRuntimeCompiler: wt, render: Tt, renderList: F, renderSlot: Et, resolveComponent: Dt, resolveDirective: Ot, resolveDynamicComponent: kt, resolveFilter: At, resolveTransitionHooks: jt, setBlockTracking: Mt, setDevtoolsHook: Nt, setTransitionHooks: Pt, shallowReactive: Ft, shallowReadonly: It, shallowRef: Lt, ssrContextKey: Rt, ssrUtils: zt, stop: Bt, toDisplayString: I, toHandlerKey: Vt, toHandlers: Ht, toRaw: Ut, toRef: Wt, toRefs: Gt, toValue: Kt, transformVNodeArgs: qt, triggerRef: Jt, unref: L, useAttrs: Yt, useCssModule: Xt, useCssVars: Zt, useHost: Qt, useId: $t, useModel: en, useSSRContext: tn, useShadowRoot: nn, useSlots: rn, useTemplateRef: an, useTransitionState: on, vModelCheckbox: R, vModelDynamic: sn, vModelRadio: cn, vModelSelect: z, vModelText: B, vShow: ln, version: un, warn: dn, watch: V, watchEffect: fn, watchPostEffect: pn, watchSyncEffect: mn, withAsyncContext: hn, withCtx: gn, withDefaults: _n, withDirectives: H, withKeys: vn, withMemo: yn, withModifiers: U, withScopeId: bn } = window.Inventoros.Vue, W = N({
	dataUrl: "",
	actionUrl: "",
	currency: "USD",
	organization: "",
	accounts: [],
	settings: {},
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
	return e.ok && (W.accounts = e.data.accounts, W.settings = e.data.settings, W.can = e.data.can, W.today = e.data.today, W.ready = !0), e;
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
	salary: "Salary"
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
// plugins/accounts/ui/src/views/Dashboard.vue
var En = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Dn = {
	key: 1,
	class: "acc-muted"
}, On = { class: "acc-tiles" }, kn = { class: "acc-tile" }, An = { class: "acc-tile" }, jn = { class: "acc-tile" }, Mn = { class: "acc-tile" }, Nn = { class: "acc-tile" }, Pn = {
	class: "acc-two",
	style: { "margin-top": "16px" }
}, Fn = { class: "acc-card" }, In = { class: "acc-tiles" }, Ln = { class: "acc-tile" }, Rn = { class: "acc-tile" }, zn = { class: "acc-tile" }, Bn = {
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, Vn = { class: "acc-card" }, Hn = {
	class: "acc-bars",
	role: "img",
	"aria-label": "Income and expenses for the last six months"
}, Un = { class: "acc-bar-pair" }, Wn = ["title"], Gn = ["title"], Kn = {
	class: "acc-card",
	style: { "margin-top": "16px" }
}, qn = { class: "acc-head" }, Jn = { class: "acc-table-wrap" }, Yn = { class: "acc-table" }, Xn = { style: { "white-space": "nowrap" } }, Zn = ["onClick"], Qn = { class: "acc-num" }, $n = { key: 0 }, er = {
	__name: "Dashboard",
	emits: ["report", "go"],
	setup(e, { emit: t }) {
		let n = t, r = P(null), i = P(""), a = C(() => Math.max(1, ...(r.value?.trend || []).flatMap((e) => [e.income, e.expenses]))), o = (e) => `${Math.max(2, Math.round(Math.max(0, e) / a.value * 100))}%`;
		j(async () => {
			let e = await G("dashboard");
			e.ok ? r.value = e.data : i.value = e.error;
		});
		let c = () => ({
			from: Tn(),
			to: W.today
		});
		return (e, t) => (M(), E("div", null, [
			i.value ? (M(), E("p", En, I(i.value), 1)) : T("", !0),
			!r.value && !i.value ? (M(), E("p", Dn, "Loading...")) : T("", !0),
			r.value ? (M(), E(s, { key: 2 }, [
				D("div", On, [
					D("div", kn, [t[4] ||= D("span", null, "Cash in hand", -1), D("strong", { class: A({ "acc-neg": r.value.cash < 0 }) }, I(L(q)(r.value.cash)), 3)]),
					D("div", An, [t[5] ||= D("span", null, "Bank balance", -1), D("strong", { class: A({ "acc-neg": r.value.bank < 0 }) }, I(L(q)(r.value.bank)), 3)]),
					D("div", jn, [
						t[6] ||= D("span", null, "Customers owe you", -1),
						D("strong", null, I(L(q)(r.value.receivable)), 1),
						D("small", null, [D("button", {
							type: "button",
							class: "acc-link",
							onClick: t[0] ||= (e) => n("report", { name: "receivables" })
						}, " Who owes ")])
					]),
					D("div", Mn, [
						t[7] ||= D("span", null, "You owe suppliers", -1),
						D("strong", null, I(L(q)(r.value.payable)), 1),
						D("small", null, [D("button", {
							type: "button",
							class: "acc-link",
							onClick: t[1] ||= (e) => n("report", { name: "payables" })
						}, " Who to pay ")])
					]),
					D("div", Nn, [t[8] ||= D("span", null, "Stock value in the books", -1), D("strong", null, I(L(q)(r.value.inventory)), 1)])
				]),
				D("div", Pn, [D("section", Fn, [
					t[11] ||= D("h2", null, "This month", -1),
					D("div", In, [
						D("div", Ln, [t[9] ||= D("span", null, "Income", -1), D("strong", null, I(L(q)(r.value.month.income)), 1)]),
						D("div", Rn, [t[10] ||= D("span", null, "Costs and expenses", -1), D("strong", null, I(L(q)(r.value.month.expenses)), 1)]),
						D("div", zn, [D("span", null, I(r.value.month.profit < 0 ? "Loss" : "Profit"), 1), D("strong", { class: A(r.value.month.profit < 0 ? "acc-neg" : "acc-pos") }, I(L(q)(Math.abs(r.value.month.profit))), 3)])
					]),
					D("p", Bn, [O(" Year so far (from " + I(r.value.year.from) + "): income " + I(L(q)(r.value.year.income)) + ", " + I(r.value.year.profit < 0 ? "loss" : "profit") + " " + I(L(q)(Math.abs(r.value.year.profit))) + ". ", 1), D("button", {
						type: "button",
						class: "acc-link",
						onClick: t[2] ||= (e) => n("report", {
							name: "profit-loss",
							params: c()
						})
					}, " Profit and loss ")])
				]), D("section", Vn, [
					t[12] ||= D("h2", null, "Last six months", -1),
					D("div", Hn, [(M(!0), E(s, null, F(r.value.trend, (e) => (M(), E("div", { key: e.month }, [D("div", Un, [D("i", {
						style: rt({ height: o(e.income) }),
						title: `Income ${L(J)(e.income) || "0"}`
					}, null, 12, Wn), D("i", {
						style: rt({ height: o(e.expenses) }),
						title: `Expenses ${L(J)(e.expenses) || "0"}`
					}, null, 12, Gn)]), D("small", null, I(e.month.slice(5)) + "/" + I(e.month.slice(2, 4)), 1)]))), 128))]),
					t[13] ||= D("p", {
						class: "acc-small acc-muted",
						style: { margin: "8px 0 0" }
					}, "Green is income, red is costs and expenses.", -1)
				])]),
				D("section", Kn, [D("div", qn, [t[14] ||= D("h2", null, "Latest vouchers", -1), D("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[3] ||= (e) => n("go", "vouchers")
				}, "All vouchers")]), D("div", Jn, [D("table", Yn, [D("tbody", null, [(M(!0), E(s, null, F(r.value.recent, (e) => (M(), E("tr", { key: e.id }, [
					D("td", Xn, I(e.date), 1),
					D("td", null, [D("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => L(W).openVoucher = e.id
					}, I(e.number), 9, Zn)]),
					D("td", null, I(L(Z)(e.type)), 1),
					D("td", null, I(e.payee || e.narration), 1),
					D("td", Qn, I(L(J)(e.amount)), 1)
				]))), 128)), r.value.recent.length ? T("", !0) : (M(), E("tr", $n, [...t[15] ||= [D("td", { class: "acc-muted" }, " Nothing posted yet. Sales and purchases post themselves; use Settings to bring in records made before Accounts was switched on. ", -1)]]))])])])])
			], 64)) : T("", !0)
		]));
	}
}, tr = {
	class: "acc-row",
	style: {
		"flex-wrap": "nowrap",
		gap: "6px"
	}
}, nr = ["value"], rr = {
	class: "acc-picker",
	style: {
		flex: "1",
		"min-width": "0"
	}
}, ir = ["placeholder"], ar = {
	key: 0,
	class: "acc-picker-list"
}, or = ["onMousedown"], $ = {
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
		let n = e, r = t, i = P(n.modelValue?.type || n.types[0]), a = P(n.modelValue?.name || ""), o = P([]), c = P(!1), l = null;
		V(() => n.modelValue, (e) => {
			a.value = e?.name || "", e?.type && (i.value = e.type);
		}), V(() => n.types, (e) => {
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
		return (t, n) => (M(), E("div", tr, [e.types.length > 1 ? H((M(), E("select", {
			key: 0,
			"onUpdate:modelValue": n[0] ||= (e) => i.value = e,
			class: "acc-select",
			style: {
				width: "110px",
				"flex-shrink": "0"
			},
			"aria-label": "Party type",
			onChange: m
		}, [(M(!0), E(s, null, F(e.types, (e) => (M(), E("option", {
			key: e,
			value: e
		}, I(e.charAt(0).toUpperCase() + e.slice(1)), 9, nr))), 128))], 544)), [[z, i.value]]) : T("", !0), D("div", rr, [H(D("input", {
			"onUpdate:modelValue": n[1] ||= (e) => a.value = e,
			type: "text",
			class: "acc-input",
			placeholder: e.placeholder,
			autocomplete: "off",
			onInput: d,
			onFocus: u,
			onBlur: h
		}, null, 40, ir), [[B, a.value]]), c.value && o.value.length ? (M(), E("ul", ar, [(M(!0), E(s, null, F(o.value, (e) => (M(), E("li", { key: e.id }, [D("button", {
			type: "button",
			onMousedown: U((t) => f(e), ["prevent"])
		}, I(e.name), 41, or)]))), 128))])) : T("", !0)])]));
	}
}, sr = { class: "acc-head" }, cr = { class: "acc-grid" }, lr = { class: "acc-field" }, ur = {
	key: 0,
	class: "acc-field"
}, dr = ["value"], fr = {
	key: 1,
	class: "acc-field"
}, pr = { class: "acc-field" }, mr = {
	class: "acc-table-wrap",
	style: { "margin-top": "16px" }
}, hr = { class: "acc-table" }, gr = { style: { "min-width": "220px" } }, _r = {
	key: 1,
	class: "acc-num",
	style: { width: "150px" }
}, vr = ["onUpdate:modelValue", "onChange"], yr = ["value"], br = ["onUpdate:modelValue"], xr = ["onUpdate:modelValue", "onInput"], Sr = ["onUpdate:modelValue", "onInput"], Cr = { key: 1 }, wr = ["onUpdate:modelValue"], Tr = ["onClick"], Er = { class: "acc-num" }, Dr = { class: "acc-num" }, Or = {
	key: 1,
	class: "acc-num"
}, kr = {
	key: 0,
	class: "acc-small acc-neg"
}, Ar = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, jr = {
	key: 1,
	class: "acc-message acc-message-bad"
}, Mr = {
	class: "acc-row",
	style: { "margin-top": "16px" }
}, Nr = ["disabled"], Pr = {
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
		}, a = C(() => n.type === "journal" || n.type === "opening"), o = C(() => [
			"cash_payment",
			"bank_payment",
			"expense"
		].includes(n.type)), c = C(() => n.type.startsWith("cash_") ? ["cash"] : n.type.startsWith("bank_") ? ["bank"] : ["cash", "bank"]), l = C(() => X((e) => c.value.includes(e.kind))), u = C(() => X((e) => n.type === "expense" ? e.type === "expense" : a.value || e.id !== f.moneyAccountId)), d = () => ({
			account_id: null,
			party: null,
			amount: "",
			debit: "",
			credit: "",
			memo: ""
		}), f = N({
			date: W.today,
			narration: "",
			reference: "",
			payee: "",
			moneyAccountId: null,
			lines: [d(), d()]
		}), p = P(""), m = P(!1);
		function h() {
			f.date = W.today, f.narration = "", f.reference = "", f.payee = "", f.moneyAccountId = l.value[0]?.id ?? null, f.lines = a.value ? [d(), d()] : [d()], p.value = "";
		}
		V(() => n.type, h, { immediate: !0 });
		let g = (e) => W.accounts.find((t) => t.id === e), _ = (e) => i[g(e.account_id)?.kind] || null;
		function v(e) {
			let t = _(e);
			(!t || e.party && !t.includes(e.party.type)) && (e.party = null);
		}
		let y = (e) => {
			let t = Number(e);
			return Number.isFinite(t) && t > 0 ? Math.round(t * 100) / 100 : 0;
		}, b = C(() => {
			if (a.value) {
				let e = f.lines.reduce((e, t) => e + y(t.debit), 0), t = f.lines.reduce((e, t) => e + y(t.credit), 0);
				return {
					debit: e,
					credit: t,
					difference: Math.round((e - t) * 100) / 100
				};
			}
			let e = f.lines.reduce((e, t) => e + y(t.amount), 0);
			return {
				debit: e,
				credit: e,
				difference: 0
			};
		});
		function x() {
			f.lines.push(d());
		}
		function S(e) {
			f.lines.splice(e, 1), f.lines.length || f.lines.push(d());
		}
		function ee() {
			let e = [];
			if (f.lines.forEach((t) => {
				let n = a.value ? y(t.debit) : o.value ? y(t.amount) : 0, r = a.value ? y(t.credit) : o.value ? 0 : y(t.amount);
				t.account_id && (n || r) && e.push({
					account_id: t.account_id,
					debit: n,
					credit: r,
					party_type: t.party?.type || null,
					party_id: t.party?.id || null,
					memo: t.memo || null
				});
			}), !a.value && e.length) {
				let t = b.value.debit;
				e.push({
					account_id: f.moneyAccountId,
					debit: o.value ? 0 : t,
					credit: o.value ? t : 0,
					party_type: null,
					party_id: null,
					memo: null
				});
			}
			return e;
		}
		async function te() {
			if (p.value = "", !a.value && !f.moneyAccountId) {
				p.value = "Choose the cash or bank account.";
				return;
			}
			let e = ee();
			if (e.length < 2) {
				p.value = "Add at least one line with an account and an amount.";
				return;
			}
			if (a.value && b.value.difference !== 0) {
				p.value = "Debits and credits must be equal.";
				return;
			}
			m.value = !0;
			let t = await K("vouchers", {
				type: n.type,
				date: f.date,
				narration: f.narration || null,
				reference: f.reference || null,
				payee: f.payee || null,
				lines: e
			});
			m.value = !1, t.ok ? (h(), r("saved", t.data.voucher)) : p.value = t.error;
		}
		return (t, n) => (M(), E("form", {
			class: "acc-card",
			onSubmit: U(te, ["prevent"])
		}, [
			D("div", sr, [D("h2", null, "New " + I(L(Z)(e.type).toLowerCase()), 1), D("button", {
				type: "button",
				class: "acc-btn acc-btn-small",
				onClick: n[0] ||= (e) => r("cancel")
			}, "Cancel")]),
			D("div", cr, [
				D("label", lr, [n[6] ||= D("span", null, "Date", -1), H(D("input", {
					"onUpdate:modelValue": n[1] ||= (e) => f.date = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[B, f.date]])]),
				a.value ? T("", !0) : (M(), E("label", ur, [D("span", null, I(o.value ? "Paid from" : "Received in"), 1), H(D("select", {
					"onUpdate:modelValue": n[2] ||= (e) => f.moneyAccountId = e,
					class: "acc-select",
					required: ""
				}, [(M(!0), E(s, null, F(l.value, (e) => (M(), E("option", {
					key: e.id,
					value: e.id
				}, I(L(Y)(e)), 9, dr))), 128))], 512), [[z, f.moneyAccountId]])])),
				a.value ? T("", !0) : (M(), E("label", fr, [D("span", null, I(o.value ? "Paid to" : "Received from"), 1), H(D("input", {
					"onUpdate:modelValue": n[3] ||= (e) => f.payee = e,
					type: "text",
					class: "acc-input",
					maxlength: "160"
				}, null, 512), [[B, f.payee]])])),
				D("label", pr, [n[7] ||= D("span", null, "Reference (cheque, bill or slip number)", -1), H(D("input", {
					"onUpdate:modelValue": n[4] ||= (e) => f.reference = e,
					type: "text",
					class: "acc-input",
					maxlength: "120"
				}, null, 512), [[B, f.reference]])])
			]),
			D("div", mr, [D("table", hr, [
				D("thead", null, [D("tr", null, [
					D("th", gr, I(e.type === "expense" ? "Expense head" : "Account"), 1),
					n[10] ||= D("th", { style: { "min-width": "220px" } }, "Party", -1),
					n[11] ||= D("th", { style: { "min-width": "160px" } }, "Note", -1),
					a.value ? (M(), E(s, { key: 0 }, [n[8] ||= D("th", {
						class: "acc-num",
						style: { width: "130px" }
					}, "Debit", -1), n[9] ||= D("th", {
						class: "acc-num",
						style: { width: "130px" }
					}, "Credit", -1)], 64)) : (M(), E("th", _r, "Amount")),
					n[12] ||= D("th", { style: { width: "40px" } }, null, -1)
				])]),
				D("tbody", null, [(M(!0), E(s, null, F(f.lines, (e, t) => (M(), E("tr", { key: t }, [
					D("td", null, [H(D("select", {
						"onUpdate:modelValue": (t) => e.account_id = t,
						class: "acc-select",
						"aria-label": "Account",
						onChange: (t) => v(e)
					}, [n[13] ||= D("option", { value: null }, "Choose...", -1), (M(!0), E(s, null, F(u.value, (e) => (M(), E("option", {
						key: e.id,
						value: e.id
					}, I(L(Y)(e)), 9, yr))), 128))], 40, vr), [[z, e.account_id]])]),
					D("td", null, [_(e) ? (M(), w($, {
						key: 0,
						modelValue: e.party,
						"onUpdate:modelValue": (t) => e.party = t,
						types: _(e)
					}, null, 8, [
						"modelValue",
						"onUpdate:modelValue",
						"types"
					])) : T("", !0)]),
					D("td", null, [H(D("input", {
						"onUpdate:modelValue": (t) => e.memo = t,
						type: "text",
						class: "acc-input",
						maxlength: "255",
						"aria-label": "Note"
					}, null, 8, br), [[B, e.memo]])]),
					a.value ? (M(), E(s, { key: 0 }, [D("td", null, [H(D("input", {
						"onUpdate:modelValue": (t) => e.debit = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Debit",
						onInput: (t) => e.debit && (e.credit = "")
					}, null, 40, xr), [[B, e.debit]])]), D("td", null, [H(D("input", {
						"onUpdate:modelValue": (t) => e.credit = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Credit",
						onInput: (t) => e.credit && (e.debit = "")
					}, null, 40, Sr), [[B, e.credit]])])], 64)) : (M(), E("td", Cr, [H(D("input", {
						"onUpdate:modelValue": (t) => e.amount = t,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num",
						"aria-label": "Amount"
					}, null, 8, wr), [[B, e.amount]])])),
					D("td", null, [D("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						"aria-label": "Remove line",
						onClick: (e) => S(t)
					}, " × ", 8, Tr)])
				]))), 128))]),
				D("tfoot", null, [D("tr", null, [
					D("td", { colspan: "3" }, [D("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: x
					}, "Add line")]),
					a.value ? (M(), E(s, { key: 0 }, [D("td", Er, I(L(J)(b.value.debit) || "0.00"), 1), D("td", Dr, I(L(J)(b.value.credit) || "0.00"), 1)], 64)) : (M(), E("td", Or, I(L(J)(b.value.debit) || "0.00"), 1)),
					n[14] ||= D("td", null, null, -1)
				])])
			])]),
			a.value && b.value.difference !== 0 ? (M(), E("p", kr, " Out of balance by " + I(L(J)(Math.abs(b.value.difference))), 1)) : T("", !0),
			D("label", Ar, [n[15] ||= D("span", null, "Narration", -1), H(D("input", {
				"onUpdate:modelValue": n[5] ||= (e) => f.narration = e,
				type: "text",
				class: "acc-input",
				maxlength: "1000"
			}, null, 512), [[B, f.narration]])]),
			p.value ? (M(), E("p", jr, I(p.value), 1)) : T("", !0),
			D("div", Mr, [D("button", {
				type: "submit",
				class: "acc-btn acc-btn-primary",
				disabled: m.value
			}, I(m.value ? "Saving..." : "Post voucher"), 9, Nr)])
		], 32));
	}
}, Fr = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Ir = ["onClick"], Lr = {
	key: 2,
	class: "acc-message acc-message-ok"
}, Rr = { class: "acc-card" }, zr = { class: "acc-head" }, Br = {
	key: 0,
	class: "acc-field",
	style: { width: "180px" }
}, Vr = ["value"], Hr = {
	class: "acc-field",
	style: { width: "150px" }
}, Ur = {
	class: "acc-field",
	style: { width: "150px" }
}, Wr = {
	class: "acc-field",
	style: { width: "130px" }
}, Gr = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "160px"
	}
}, Kr = {
	key: 0,
	class: "acc-message acc-message-bad"
}, qr = { class: "acc-table-wrap" }, Jr = { style: { "white-space": "nowrap" } }, Yr = ["onClick"], Xr = { class: "acc-num" }, Zr = { key: 0 }, Qr = {
	colspan: "7",
	class: "acc-muted"
}, $r = {
	key: 1,
	class: "acc-row acc-noprint",
	style: { "margin-top": "12px" }
}, ei = ["disabled"], ti = { class: "acc-muted" }, ni = ["disabled"], ri = {
	__name: "Vouchers",
	props: { preset: {
		type: String,
		default: ""
	} },
	setup(e) {
		let t = e, n = N({
			type: t.preset,
			from: "",
			to: "",
			q: "",
			status: ""
		}), r = N({
			rows: [],
			total: 0,
			page: 1,
			per_page: 50
		}), i = P(!1), a = P(""), o = P(""), c = P(""), l = P(null), u = C(() => W.can.post ? t.preset ? [t.preset] : [
			"journal",
			"cash_payment",
			"cash_receipt",
			"bank_payment",
			"bank_receipt",
			"expense",
			...W.can.manage ? ["opening"] : []
		] : []), d = C(() => Math.max(1, Math.ceil(r.total / r.per_page)));
		async function f(e = 1) {
			i.value = !0;
			let t = await G("vouchers", {
				...n,
				page: e
			});
			i.value = !1, t.ok ? (a.value = "", Object.assign(r, t.data)) : a.value = t.error;
		}
		function p(e) {
			o.value = "", c.value = `${e.number} posted.`, f(1);
		}
		function m() {
			Object.assign(n, {
				type: t.preset,
				from: "",
				to: "",
				q: "",
				status: ""
			}), f(1);
		}
		return j(() => f(1)), V(() => W.voucherChanged, () => f(r.page)), (t, h) => (M(), E("div", null, [
			u.value.length && !o.value ? (M(), E("div", Fr, [(M(!0), E(s, null, F(u.value, (e) => (M(), E("button", {
				key: e,
				type: "button",
				class: A(["acc-btn", { "acc-btn-primary": u.value.length === 1 }]),
				onClick: (t) => {
					o.value = e, c.value = "";
				}
			}, " New " + I(L(Z)(e).toLowerCase()), 11, Ir))), 128))])) : T("", !0),
			o.value ? (M(), w(Pr, {
				key: 1,
				type: o.value,
				onSaved: p,
				onCancel: h[0] ||= (e) => o.value = ""
			}, null, 8, ["type"])) : T("", !0),
			c.value ? (M(), E("p", Lr, I(c.value), 1)) : T("", !0),
			D("section", Rr, [
				D("div", zr, [D("h2", null, I(e.preset === "expense" ? "Expenses" : "Vouchers"), 1), D("button", {
					type: "button",
					class: "acc-btn acc-btn-small acc-noprint",
					onClick: h[1] ||= (e) => L(Q)(l.value, "vouchers")
				}, " Export CSV ")]),
				D("form", {
					class: "acc-row acc-noprint",
					style: { "margin-bottom": "12px" },
					onSubmit: h[7] ||= U((e) => f(1), ["prevent"])
				}, [
					e.preset ? T("", !0) : (M(), E("label", Br, [h[11] ||= D("span", null, "Type", -1), H(D("select", {
						"onUpdate:modelValue": h[2] ||= (e) => n.type = e,
						class: "acc-select"
					}, [h[10] ||= D("option", { value: "" }, "All types", -1), (M(!0), E(s, null, F(L(wn), (e, t) => (M(), E("option", {
						key: t,
						value: t
					}, I(e), 9, Vr))), 128))], 512), [[z, n.type]])])),
					D("label", Hr, [h[12] ||= D("span", null, "From", -1), H(D("input", {
						"onUpdate:modelValue": h[3] ||= (e) => n.from = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[B, n.from]])]),
					D("label", Ur, [h[13] ||= D("span", null, "To", -1), H(D("input", {
						"onUpdate:modelValue": h[4] ||= (e) => n.to = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[B, n.to]])]),
					D("label", Wr, [h[15] ||= D("span", null, "Status", -1), H(D("select", {
						"onUpdate:modelValue": h[5] ||= (e) => n.status = e,
						class: "acc-select"
					}, [...h[14] ||= [
						D("option", { value: "" }, "All", -1),
						D("option", { value: "posted" }, "Posted", -1),
						D("option", { value: "void" }, "Void", -1)
					]], 512), [[z, n.status]])]),
					D("label", Gr, [h[16] ||= D("span", null, "Search", -1), H(D("input", {
						"onUpdate:modelValue": h[6] ||= (e) => n.q = e,
						type: "search",
						class: "acc-input",
						placeholder: "Number, party, narration"
					}, null, 512), [[B, n.q]])]),
					h[17] ||= D("button", {
						type: "submit",
						class: "acc-btn"
					}, "Show", -1),
					D("button", {
						type: "button",
						class: "acc-btn",
						onClick: m
					}, "Clear")
				], 32),
				a.value ? (M(), E("p", Kr, I(a.value), 1)) : T("", !0),
				D("div", qr, [D("table", {
					ref_key: "table",
					ref: l,
					class: "acc-table"
				}, [h[18] ||= D("thead", null, [D("tr", null, [
					D("th", null, "Date"),
					D("th", null, "Number"),
					D("th", null, "Type"),
					D("th", null, "Party"),
					D("th", null, "Narration"),
					D("th", { class: "acc-num" }, "Amount"),
					D("th", null, "Status")
				])], -1), D("tbody", null, [(M(!0), E(s, null, F(r.rows, (e) => (M(), E("tr", { key: e.id }, [
					D("td", Jr, I(e.date), 1),
					D("td", null, [D("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => L(W).openVoucher = e.id
					}, I(e.number), 9, Yr)]),
					D("td", null, I(L(Z)(e.type)), 1),
					D("td", null, I(e.payee), 1),
					D("td", null, I(e.narration), 1),
					D("td", Xr, I(L(J)(e.amount)), 1),
					D("td", null, [D("span", { class: A(["acc-badge", { "acc-badge-void": e.status === "void" }]) }, I(e.status === "void" ? "Void" : "Posted"), 3)])
				]))), 128)), r.rows.length ? T("", !0) : (M(), E("tr", Zr, [D("td", Qr, I(i.value ? "Loading..." : "No vouchers match."), 1)]))])], 512)]),
				d.value > 1 ? (M(), E("div", $r, [
					D("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						disabled: r.page <= 1,
						onClick: h[8] ||= (e) => f(r.page - 1)
					}, " Previous ", 8, ei),
					D("span", ti, "Page " + I(r.page) + " of " + I(d.value) + " (" + I(r.total) + " vouchers)", 1),
					D("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						disabled: r.page >= d.value,
						onClick: h[9] ||= (e) => f(r.page + 1)
					}, " Next ", 8, ni)
				])) : T("", !0)
			])
		]));
	}
}, ii = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, ai = { class: "acc-head" }, oi = { class: "acc-grid" }, si = { class: "acc-field" }, ci = { class: "acc-field" }, li = { class: "acc-field" }, ui = ["disabled"], di = ["value"], fi = {
	key: 0,
	class: "acc-field"
}, pi = ["value"], mi = {
	key: 0,
	class: "acc-grid",
	style: { "margin-top": "12px" }
}, hi = { class: "acc-field" }, gi = { class: "acc-field" }, _i = { class: "acc-field" }, vi = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, yi = {
	key: 1,
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center",
		"margin-top": "12px"
	}
}, bi = {
	key: 2,
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, xi = {
	key: 3,
	class: "acc-message acc-message-bad"
}, Si = {
	class: "acc-row",
	style: { "margin-top": "16px" }
}, Ci = {
	key: 2,
	class: "acc-message acc-message-ok"
}, wi = { class: "acc-card" }, Ti = { class: "acc-head" }, Ei = { class: "acc-table-wrap" }, Di = { class: "acc-group" }, Oi = { colspan: "5" }, ki = ["onClick"], Ai = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, ji = { class: "acc-muted" }, Mi = { class: "acc-noprint" }, Ni = ["onClick"], Pi = {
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
		}, a = P(null), o = P(""), c = P(""), l = P(null), u = N({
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
		}), d = C(() => r.map((e) => ({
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
			if (!window.confirm(`Delete account ${u.code} ${u.name}?`)) return;
			let e = await K(`accounts/${u.id}/delete`);
			e.ok ? (W.accounts = e.data.accounts, a.value = null, c.value = "Deleted.") : o.value = e.error;
		}
		let _ = (e) => n("report", {
			name: "ledger",
			params: { account_id: e.id }
		});
		return Cn(), (e, t) => (M(), E("div", null, [
			L(W).can.manage && !a.value ? (M(), E("div", ii, [D("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: t[0] ||= (e) => p()
			}, "New account"), D("button", {
				type: "button",
				class: "acc-btn",
				onClick: m
			}, "New bank account")])) : T("", !0),
			a.value ? (M(), E("form", {
				key: 1,
				class: "acc-card",
				onSubmit: U(h, ["prevent"])
			}, [
				D("div", ai, [D("h2", null, I(u.id ? "Edit account" : "New account"), 1), D("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[1] ||= (e) => a.value = null
				}, "Cancel")]),
				D("div", oi, [
					D("label", si, [t[13] ||= D("span", null, "Code", -1), H(D("input", {
						"onUpdate:modelValue": t[2] ||= (e) => u.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "20",
						required: ""
					}, null, 512), [[B, u.code]])]),
					D("label", ci, [t[14] ||= D("span", null, "Name", -1), H(D("input", {
						"onUpdate:modelValue": t[3] ||= (e) => u.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120",
						required: ""
					}, null, 512), [[B, u.name]])]),
					D("label", li, [t[15] ||= D("span", null, "Type", -1), H(D("select", {
						"onUpdate:modelValue": t[4] ||= (e) => u.type = e,
						class: "acc-select",
						disabled: u.system,
						onChange: t[5] ||= (e) => u.kind = ""
					}, [(M(), E(s, null, F(r, (e) => D("option", {
						key: e.name,
						value: e.name
					}, I(e.label), 9, di)), 64))], 40, ui), [[z, u.type]])]),
					i[u.type] && !u.system ? (M(), E("label", fi, [t[16] ||= D("span", null, "Used as", -1), H(D("select", {
						"onUpdate:modelValue": t[6] ||= (e) => u.kind = e,
						class: "acc-select"
					}, [(M(!0), E(s, null, F(i[u.type], ([e, t]) => (M(), E("option", {
						key: e,
						value: e
					}, I(t), 9, pi))), 128))], 512), [[z, u.kind]])])) : T("", !0)
				]),
				u.kind === "bank" ? (M(), E("div", mi, [
					D("label", hi, [t[17] ||= D("span", null, "Bank name", -1), H(D("input", {
						"onUpdate:modelValue": t[7] ||= (e) => u.bank_name = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[B, u.bank_name]])]),
					D("label", gi, [t[18] ||= D("span", null, "Account number or IBAN", -1), H(D("input", {
						"onUpdate:modelValue": t[8] ||= (e) => u.account_number = e,
						type: "text",
						class: "acc-input",
						maxlength: "60"
					}, null, 512), [[B, u.account_number]])]),
					D("label", _i, [t[19] ||= D("span", null, "Branch", -1), H(D("input", {
						"onUpdate:modelValue": t[9] ||= (e) => u.branch = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[B, u.branch]])])
				])) : T("", !0),
				D("label", vi, [t[20] ||= D("span", null, "Notes", -1), H(D("input", {
					"onUpdate:modelValue": t[10] ||= (e) => u.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[B, u.notes]])]),
				u.id && !u.system ? (M(), E("label", yi, [H(D("input", {
					"onUpdate:modelValue": t[11] ||= (e) => u.is_active = e,
					type: "checkbox"
				}, null, 512), [[R, u.is_active]]), t[21] ||= D("span", null, "Active (can be used on new vouchers)", -1)])) : T("", !0),
				u.system ? (M(), E("p", bi, " Automatic postings use this account, so its type cannot change and it cannot be deleted. ")) : T("", !0),
				o.value ? (M(), E("p", xi, I(o.value), 1)) : T("", !0),
				D("div", Si, [t[22] ||= D("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Save", -1), u.id && !u.system ? (M(), E("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-danger",
					onClick: g
				}, " Delete ")) : T("", !0)])
			], 32)) : T("", !0),
			c.value ? (M(), E("p", Ci, I(c.value), 1)) : T("", !0),
			D("section", wi, [D("div", Ti, [t[23] ||= D("h2", null, "Chart of accounts", -1), D("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: t[12] ||= (e) => L(Q)(l.value, "chart-of-accounts")
			}, " Export CSV ")]), D("div", Ei, [D("table", {
				ref_key: "table",
				ref: l,
				class: "acc-table"
			}, [t[24] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Code"),
				D("th", null, "Account"),
				D("th", null, "Details"),
				D("th", { class: "acc-num" }, "Balance"),
				D("th", { class: "acc-noprint" })
			])], -1), D("tbody", null, [(M(!0), E(s, null, F(d.value, (e) => (M(), E(s, { key: e.name }, [D("tr", Di, [D("td", Oi, I(e.label), 1)]), (M(!0), E(s, null, F(e.accounts, (e) => (M(), E("tr", { key: e.id }, [
				D("td", null, I(e.code), 1),
				D("td", null, [D("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => _(e)
				}, I(e.name), 9, ki), e.is_active ? T("", !0) : (M(), E("span", Ai, "Inactive"))]),
				D("td", ji, I([
					e.bank_name,
					e.account_number,
					e.branch,
					e.notes
				].filter(Boolean).join(" · ")), 1),
				D("td", { class: A(["acc-num", { "acc-neg": f(e) < 0 }]) }, I(L(J)(f(e)) || "0.00"), 3),
				D("td", Mi, [L(W).can.manage ? (M(), E("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: (t) => p(e)
				}, " Edit ", 8, Ni)) : T("", !0)])
			]))), 128))], 64))), 128))])], 512)])])
		]));
	}
}, Fi = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Ii = { class: "acc-head" }, Li = { class: "acc-grid" }, Ri = { class: "acc-field" }, zi = { class: "acc-field" }, Bi = { class: "acc-field" }, Vi = ["value"], Hi = { class: "acc-field" }, Ui = ["value"], Wi = { class: "acc-field" }, Gi = { class: "acc-field" }, Ki = { class: "acc-field" }, qi = { class: "acc-field" }, Ji = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, Yi = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Xi = { class: "acc-head" }, Zi = { class: "acc-row" }, Qi = {
	class: "acc-field",
	style: { width: "180px" }
}, $i = {
	key: 0,
	class: "acc-message acc-message-bad"
}, ea = { class: "acc-head" }, ta = { class: "acc-grid" }, na = { class: "acc-field" }, ra = { class: "acc-field" }, ia = { class: "acc-field" }, aa = ["value"], oa = {
	key: 0,
	class: "acc-message acc-message-bad"
}, sa = {
	key: 4,
	class: "acc-message acc-message-ok"
}, ca = {
	key: 5,
	class: "acc-message acc-message-bad"
}, la = { class: "acc-card" }, ua = { class: "acc-head" }, da = { class: "acc-table-wrap" }, fa = {
	key: 0,
	class: "acc-muted acc-small"
}, pa = { style: { "white-space": "nowrap" } }, ma = { class: "acc-num" }, ha = { class: "acc-num" }, ga = { class: "acc-num" }, _a = { class: "acc-num" }, va = { class: "acc-noprint" }, ya = ["onClick"], ba = { key: 0 }, xa = { key: 0 }, Sa = { class: "acc-num" }, Ca = { class: "acc-num" }, wa = { class: "acc-num" }, Ta = {
	__name: "Assets",
	setup(e) {
		let t = P([]), n = P(""), r = P(""), i = P(""), a = P(null), o = C(() => X((e) => e.kind === "fixed_asset")), c = C(() => X((e) => [
			"cash",
			"bank",
			"payable"
		].includes(e.kind) || e.system_key === "opening" || e.system_key === "capital")), l = C(() => X((e) => ["cash", "bank"].includes(e.kind))), u = N({
			name: "",
			code: "",
			account_id: null,
			paid_from_account_id: null,
			purchased_on: W.today,
			cost: "",
			salvage: "",
			life_months: 60,
			notes: ""
		}), d = N({ through: W.today }), f = N({
			id: null,
			name: "",
			date: W.today,
			amount: "",
			account_id: null
		}), p = C(() => t.value.filter((e) => e.status === "active").reduce((e, t) => ({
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
		return j(m), (e, m) => (M(), E("div", null, [
			L(W).can.post && !i.value ? (M(), E("div", Fi, [D("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: m[0] ||= (e) => h("new")
			}, "New asset"), D("button", {
				type: "button",
				class: "acc-btn",
				onClick: m[1] ||= (e) => h("depreciate")
			}, "Run depreciation")])) : T("", !0),
			i.value === "new" ? (M(), E("form", {
				key: 1,
				class: "acc-card",
				onSubmit: U(g, ["prevent"])
			}, [
				D("div", Ii, [m[19] ||= D("h2", null, "New asset", -1), D("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[2] ||= (e) => i.value = ""
				}, "Cancel")]),
				D("div", Li, [
					D("label", Ri, [m[20] ||= D("span", null, "Name", -1), H(D("input", {
						"onUpdate:modelValue": m[3] ||= (e) => u.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "160",
						required: ""
					}, null, 512), [[B, u.name]])]),
					D("label", zi, [m[21] ||= D("span", null, "Tag or serial number", -1), H(D("input", {
						"onUpdate:modelValue": m[4] ||= (e) => u.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[B, u.code]])]),
					D("label", Bi, [m[22] ||= D("span", null, "Asset account", -1), H(D("select", {
						"onUpdate:modelValue": m[5] ||= (e) => u.account_id = e,
						class: "acc-select",
						required: ""
					}, [(M(!0), E(s, null, F(o.value, (e) => (M(), E("option", {
						key: e.id,
						value: e.id
					}, I(L(Y)(e)), 9, Vi))), 128))], 512), [[z, u.account_id]])]),
					D("label", Hi, [m[23] ||= D("span", null, "Paid from", -1), H(D("select", {
						"onUpdate:modelValue": m[6] ||= (e) => u.paid_from_account_id = e,
						class: "acc-select",
						required: ""
					}, [(M(!0), E(s, null, F(c.value, (e) => (M(), E("option", {
						key: e.id,
						value: e.id
					}, I(L(Y)(e)), 9, Ui))), 128))], 512), [[z, u.paid_from_account_id]])]),
					D("label", Wi, [m[24] ||= D("span", null, "Bought on", -1), H(D("input", {
						"onUpdate:modelValue": m[7] ||= (e) => u.purchased_on = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[B, u.purchased_on]])]),
					D("label", Gi, [m[25] ||= D("span", null, "Cost", -1), H(D("input", {
						"onUpdate:modelValue": m[8] ||= (e) => u.cost = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[B, u.cost]])]),
					D("label", Ki, [m[26] ||= D("span", null, "Resale value at end of life", -1), H(D("input", {
						"onUpdate:modelValue": m[9] ||= (e) => u.salvage = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[B, u.salvage]])]),
					D("label", qi, [m[27] ||= D("span", null, "Useful life (months)", -1), H(D("input", {
						"onUpdate:modelValue": m[10] ||= (e) => u.life_months = e,
						type: "number",
						min: "1",
						max: "1200",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[
						B,
						u.life_months,
						void 0,
						{ number: !0 }
					]])])
				]),
				D("label", Ji, [m[28] ||= D("span", null, "Notes", -1), H(D("input", {
					"onUpdate:modelValue": m[11] ||= (e) => u.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[B, u.notes]])]),
				m[29] ||= D("p", {
					class: "acc-small acc-muted",
					style: { margin: "12px 0 0" }
				}, " For an asset you already owned before using Accounts, choose Opening balance equity under \"Paid from\". ", -1),
				n.value ? (M(), E("p", Yi, I(n.value), 1)) : T("", !0),
				m[30] ||= D("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Save asset", -1)
			], 32)) : T("", !0),
			i.value === "depreciate" ? (M(), E("form", {
				key: 2,
				class: "acc-card",
				onSubmit: U(_, ["prevent"])
			}, [
				D("div", Xi, [m[31] ||= D("h2", null, "Run depreciation", -1), D("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[12] ||= (e) => i.value = ""
				}, "Cancel")]),
				m[34] ||= D("p", {
					class: "acc-muted",
					style: { margin: "0 0 12px" }
				}, " Posts one voucher for every full month each active asset has been owned and not yet depreciated, spread evenly over its useful life. ", -1),
				D("div", Zi, [D("label", Qi, [m[32] ||= D("span", null, "Up to", -1), H(D("input", {
					"onUpdate:modelValue": m[13] ||= (e) => d.through = e,
					type: "date",
					class: "acc-input",
					required: ""
				}, null, 512), [[B, d.through]])]), m[33] ||= D("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Post depreciation", -1)]),
				n.value ? (M(), E("p", $i, I(n.value), 1)) : T("", !0)
			], 32)) : T("", !0),
			i.value === "dispose" ? (M(), E("form", {
				key: 3,
				class: "acc-card",
				onSubmit: U(y, ["prevent"])
			}, [
				D("div", ea, [D("h2", null, "Dispose of " + I(f.name), 1), D("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: m[14] ||= (e) => i.value = ""
				}, "Cancel")]),
				D("div", ta, [
					D("label", na, [m[35] ||= D("span", null, "Date", -1), H(D("input", {
						"onUpdate:modelValue": m[15] ||= (e) => f.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[B, f.date]])]),
					D("label", ra, [m[36] ||= D("span", null, "Sold for (0 if scrapped)", -1), H(D("input", {
						"onUpdate:modelValue": m[16] ||= (e) => f.amount = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[B, f.amount]])]),
					D("label", ia, [m[37] ||= D("span", null, "Money received in", -1), H(D("select", {
						"onUpdate:modelValue": m[17] ||= (e) => f.account_id = e,
						class: "acc-select"
					}, [(M(!0), E(s, null, F(l.value, (e) => (M(), E("option", {
						key: e.id,
						value: e.id
					}, I(L(Y)(e)), 9, aa))), 128))], 512), [[z, f.account_id]])])
				]),
				n.value ? (M(), E("p", oa, I(n.value), 1)) : T("", !0),
				m[38] ||= D("button", {
					type: "submit",
					class: "acc-btn acc-btn-danger",
					style: { "margin-top": "16px" }
				}, "Dispose of asset", -1)
			], 32)) : T("", !0),
			r.value ? (M(), E("p", sa, I(r.value), 1)) : T("", !0),
			n.value && !i.value ? (M(), E("p", ca, I(n.value), 1)) : T("", !0),
			D("section", la, [D("div", ua, [m[39] ||= D("h2", null, "Asset register", -1), D("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: m[18] ||= (e) => L(Q)(a.value, "assets")
			}, "Export CSV")]), D("div", da, [D("table", {
				ref_key: "table",
				ref: a,
				class: "acc-table"
			}, [
				m[43] ||= D("thead", null, [D("tr", null, [
					D("th", null, "Asset"),
					D("th", null, "Account"),
					D("th", null, "Bought"),
					D("th", { class: "acc-num" }, "Life"),
					D("th", { class: "acc-num" }, "Cost"),
					D("th", { class: "acc-num" }, "Depreciated"),
					D("th", { class: "acc-num" }, "Book value"),
					D("th", null, "Status"),
					D("th", { class: "acc-noprint" })
				])], -1),
				D("tbody", null, [(M(!0), E(s, null, F(t.value, (e) => (M(), E("tr", { key: e.id }, [
					D("td", null, [O(I(e.name) + " ", 1), e.code ? (M(), E("span", fa, "(" + I(e.code) + ")", 1)) : T("", !0)]),
					D("td", null, I(e.account), 1),
					D("td", pa, I(e.purchased_on), 1),
					D("td", ma, I(e.life_months) + " mo", 1),
					D("td", ha, I(L(J)(e.cost)), 1),
					D("td", ga, I(L(J)(e.depreciated)), 1),
					D("td", _a, I(e.status === "active" ? L(J)(e.book_value) : ""), 1),
					D("td", null, [D("span", { class: A(["acc-badge", { "acc-badge-void": e.status !== "active" }]) }, I(e.status === "active" ? "In use" : `Disposed ${e.disposed_on}`), 3)]),
					D("td", va, [L(W).can.post && e.status === "active" ? (M(), E("button", {
						key: 0,
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => v(e)
					}, " Dispose ", 8, ya)) : T("", !0)])
				]))), 128)), t.value.length ? T("", !0) : (M(), E("tr", ba, [...m[40] ||= [D("td", {
					colspan: "9",
					class: "acc-muted"
				}, "No assets recorded yet.", -1)]]))]),
				t.value.length ? (M(), E("tfoot", xa, [D("tr", null, [
					m[41] ||= D("td", { colspan: "4" }, "In use", -1),
					D("td", Sa, I(L(J)(p.value.cost)), 1),
					D("td", Ca, I(L(J)(p.value.depreciated)), 1),
					D("td", wa, I(L(J)(p.value.book)), 1),
					m[42] ||= D("td", { colspan: "2" }, null, -1)
				])])) : T("", !0)
			], 512)])])
		]));
	}
}, Ea = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, Da = { class: "acc-head" }, Oa = { class: "acc-grid" }, ka = { class: "acc-field" }, Aa = { class: "acc-field" }, ja = { class: "acc-field" }, Ma = { class: "acc-field" }, Na = { class: "acc-field" }, Pa = { class: "acc-field" }, Fa = { class: "acc-field" }, Ia = {
	class: "acc-field",
	style: { "margin-top": "12px" }
}, La = {
	key: 0,
	style: {
		display: "flex",
		gap: "8px",
		"align-items": "center",
		"margin-top": "12px"
	}
}, Ra = {
	key: 1,
	class: "acc-message acc-message-bad"
}, za = { class: "acc-head" }, Ba = { class: "acc-grid" }, Va = { class: "acc-field" }, Ha = { class: "acc-field" }, Ua = { class: "acc-field" }, Wa = { class: "acc-field" }, Ga = { class: "acc-field" }, Ka = ["value"], qa = {
	class: "acc-small acc-muted",
	style: { margin: "12px 0 0" }
}, Ja = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Ya = { class: "acc-head" }, Xa = { class: "acc-grid" }, Za = { class: "acc-field" }, Qa = { class: "acc-field" }, $a = { class: "acc-field" }, eo = ["value"], to = {
	key: 0,
	class: "acc-message acc-message-bad"
}, no = {
	key: 4,
	class: "acc-message acc-message-ok"
}, ro = {
	key: 5,
	class: "acc-message acc-message-bad"
}, io = { class: "acc-card" }, ao = { class: "acc-head" }, oo = { class: "acc-table-wrap" }, so = ["onClick"], co = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, lo = { style: { "white-space": "nowrap" } }, uo = { class: "acc-num" }, fo = { class: "acc-num" }, po = { class: "acc-noprint" }, mo = {
	key: 0,
	class: "acc-row",
	style: {
		gap: "6px",
		"flex-wrap": "nowrap"
	}
}, ho = ["onClick"], go = ["onClick"], _o = ["onClick"], vo = { key: 0 }, yo = {
	__name: "Employees",
	emits: ["report"],
	setup(e, { emit: t }) {
		let n = t, r = P([]), i = P(""), a = P(""), o = P(""), c = P(null), l = C(() => X((e) => ["cash", "bank"].includes(e.kind))), u = C(() => W.accounts.find((e) => e.system_key === "advances")), d = N({
			id: null,
			name: "",
			code: "",
			designation: "",
			phone: "",
			national_id: "",
			joined_on: "",
			salary: "",
			is_active: !0,
			notes: ""
		}), f = N({
			employee_id: null,
			name: "",
			month: W.today.slice(0, 7),
			date: W.today,
			amount: "",
			deduct_advance: "",
			account_id: null,
			advance: 0
		}), p = N({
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
		let S = (e) => n("report", {
			name: "party-ledger",
			params: { party: {
				type: "employee",
				id: e.id,
				name: e.name
			} }
		});
		return j(m), (e, t) => (M(), E("div", null, [
			L(W).can.post && !o.value ? (M(), E("div", Ea, [D("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: t[0] ||= (e) => g()
			}, "New employee")])) : T("", !0),
			o.value === "form" ? (M(), E("form", {
				key: 1,
				class: "acc-card",
				onSubmit: U(_, ["prevent"])
			}, [
				D("div", Da, [D("h2", null, I(d.id ? "Edit employee" : "New employee"), 1), D("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[1] ||= (e) => o.value = ""
				}, "Cancel")]),
				D("div", Oa, [
					D("label", ka, [t[22] ||= D("span", null, "Name", -1), H(D("input", {
						"onUpdate:modelValue": t[2] ||= (e) => d.name = e,
						type: "text",
						class: "acc-input",
						maxlength: "160",
						required: ""
					}, null, 512), [[B, d.name]])]),
					D("label", Aa, [t[23] ||= D("span", null, "Employee number", -1), H(D("input", {
						"onUpdate:modelValue": t[3] ||= (e) => d.code = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[B, d.code]])]),
					D("label", ja, [t[24] ||= D("span", null, "Job title", -1), H(D("input", {
						"onUpdate:modelValue": t[4] ||= (e) => d.designation = e,
						type: "text",
						class: "acc-input",
						maxlength: "120"
					}, null, 512), [[B, d.designation]])]),
					D("label", Ma, [t[25] ||= D("span", null, "Phone", -1), H(D("input", {
						"onUpdate:modelValue": t[5] ||= (e) => d.phone = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[B, d.phone]])]),
					D("label", Na, [t[26] ||= D("span", null, "National ID (CNIC)", -1), H(D("input", {
						"onUpdate:modelValue": t[6] ||= (e) => d.national_id = e,
						type: "text",
						class: "acc-input",
						maxlength: "40"
					}, null, 512), [[B, d.national_id]])]),
					D("label", Pa, [t[27] ||= D("span", null, "Joined on", -1), H(D("input", {
						"onUpdate:modelValue": t[7] ||= (e) => d.joined_on = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[B, d.joined_on]])]),
					D("label", Fa, [t[28] ||= D("span", null, "Monthly salary", -1), H(D("input", {
						"onUpdate:modelValue": t[8] ||= (e) => d.salary = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[B, d.salary]])])
				]),
				D("label", Ia, [t[29] ||= D("span", null, "Notes", -1), H(D("input", {
					"onUpdate:modelValue": t[9] ||= (e) => d.notes = e,
					type: "text",
					class: "acc-input",
					maxlength: "255"
				}, null, 512), [[B, d.notes]])]),
				d.id ? (M(), E("label", La, [H(D("input", {
					"onUpdate:modelValue": t[10] ||= (e) => d.is_active = e,
					type: "checkbox"
				}, null, 512), [[R, d.is_active]]), t[30] ||= D("span", null, "Still working here", -1)])) : T("", !0),
				i.value ? (M(), E("p", Ra, I(i.value), 1)) : T("", !0),
				t[31] ||= D("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Save employee", -1)
			], 32)) : T("", !0),
			o.value === "pay" ? (M(), E("form", {
				key: 2,
				class: "acc-card",
				onSubmit: U(y, ["prevent"])
			}, [
				D("div", za, [D("h2", null, "Pay salary: " + I(f.name), 1), D("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[11] ||= (e) => o.value = ""
				}, "Cancel")]),
				D("div", Ba, [
					D("label", Va, [t[32] ||= D("span", null, "Salary month", -1), H(D("input", {
						"onUpdate:modelValue": t[12] ||= (e) => f.month = e,
						type: "month",
						class: "acc-input",
						required: ""
					}, null, 512), [[B, f.month]])]),
					D("label", Ha, [t[33] ||= D("span", null, "Paid on", -1), H(D("input", {
						"onUpdate:modelValue": t[13] ||= (e) => f.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[B, f.date]])]),
					D("label", Ua, [t[34] ||= D("span", null, "Salary", -1), H(D("input", {
						"onUpdate:modelValue": t[14] ||= (e) => f.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[B, f.amount]])]),
					D("label", Wa, [D("span", null, "Advance to recover (owes " + I(L(J)(f.advance) || "0.00") + ")", 1), H(D("input", {
						"onUpdate:modelValue": t[15] ||= (e) => f.deduct_advance = e,
						type: "number",
						min: "0",
						step: "0.01",
						class: "acc-input acc-num"
					}, null, 512), [[B, f.deduct_advance]])]),
					D("label", Ga, [t[35] ||= D("span", null, "Paid from", -1), H(D("select", {
						"onUpdate:modelValue": t[16] ||= (e) => f.account_id = e,
						class: "acc-select",
						required: ""
					}, [(M(!0), E(s, null, F(l.value, (e) => (M(), E("option", {
						key: e.id,
						value: e.id
					}, I(L(Y)(e)), 9, Ka))), 128))], 512), [[z, f.account_id]])])
				]),
				D("p", qa, " Paid out: " + I(L(J)(Math.max(0, Number(f.amount || 0) - Number(f.deduct_advance || 0))) || "0.00"), 1),
				i.value ? (M(), E("p", Ja, I(i.value), 1)) : T("", !0),
				t[36] ||= D("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Post salary", -1)
			], 32)) : T("", !0),
			o.value === "advance" ? (M(), E("form", {
				key: 3,
				class: "acc-card",
				onSubmit: U(x, ["prevent"])
			}, [
				D("div", Ya, [D("h2", null, "Advance to " + I(p.name), 1), D("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: t[17] ||= (e) => o.value = ""
				}, "Cancel")]),
				D("div", Xa, [
					D("label", Za, [t[37] ||= D("span", null, "Date", -1), H(D("input", {
						"onUpdate:modelValue": t[18] ||= (e) => p.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[B, p.date]])]),
					D("label", Qa, [t[38] ||= D("span", null, "Amount", -1), H(D("input", {
						"onUpdate:modelValue": t[19] ||= (e) => p.amount = e,
						type: "number",
						min: "0.01",
						step: "0.01",
						class: "acc-input acc-num",
						required: ""
					}, null, 512), [[B, p.amount]])]),
					D("label", $a, [t[39] ||= D("span", null, "Paid from", -1), H(D("select", {
						"onUpdate:modelValue": t[20] ||= (e) => p.account_id = e,
						class: "acc-select",
						required: ""
					}, [(M(!0), E(s, null, F(l.value, (e) => (M(), E("option", {
						key: e.id,
						value: e.id
					}, I(L(Y)(e)), 9, eo))), 128))], 512), [[z, p.account_id]])])
				]),
				i.value ? (M(), E("p", to, I(i.value), 1)) : T("", !0),
				t[40] ||= D("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" }
				}, "Post advance", -1)
			], 32)) : T("", !0),
			a.value ? (M(), E("p", no, I(a.value), 1)) : T("", !0),
			i.value && !o.value ? (M(), E("p", ro, I(i.value), 1)) : T("", !0),
			D("section", io, [D("div", ao, [t[41] ||= D("h2", null, "Employees", -1), D("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: t[21] ||= (e) => L(Q)(c.value, "employees")
			}, "Export CSV")]), D("div", oo, [D("table", {
				ref_key: "table",
				ref: c,
				class: "acc-table"
			}, [t[43] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Name"),
				D("th", null, "Job title"),
				D("th", null, "Phone"),
				D("th", null, "Joined"),
				D("th", { class: "acc-num" }, "Salary"),
				D("th", { class: "acc-num" }, "Advance owed"),
				D("th", { class: "acc-noprint" })
			])], -1), D("tbody", null, [(M(!0), E(s, null, F(r.value, (e) => (M(), E("tr", { key: e.id }, [
				D("td", null, [D("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => S(e)
				}, I(e.name), 9, so), e.is_active ? T("", !0) : (M(), E("span", co, "Left"))]),
				D("td", null, I(e.designation), 1),
				D("td", null, I(e.phone), 1),
				D("td", lo, I(e.joined_on), 1),
				D("td", uo, I(L(J)(e.salary)), 1),
				D("td", fo, I(L(J)(e.advance)), 1),
				D("td", po, [L(W).can.post ? (M(), E("div", mo, [
					D("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => v(e)
					}, "Pay salary", 8, ho),
					D("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => b(e)
					}, "Advance", 8, go),
					D("button", {
						type: "button",
						class: "acc-btn acc-btn-small",
						onClick: (t) => g(e)
					}, "Edit", 8, _o)
				])) : T("", !0)])
			]))), 128)), r.value.length ? T("", !0) : (M(), E("tr", vo, [...t[42] ||= [D("td", {
				colspan: "7",
				class: "acc-muted"
			}, "No employees recorded yet.", -1)]]))])], 512)])])
		]));
	}
}, bo = {
	key: 0,
	class: "acc-row acc-noprint",
	style: { "margin-bottom": "16px" }
}, xo = {
	key: 1,
	class: "acc-message acc-message-bad"
}, So = { class: "acc-head" }, Co = { class: "acc-grid" }, wo = { class: "acc-field" }, To = { class: "acc-field" }, Eo = { class: "acc-field" }, Do = {
	class: "acc-field acc-picker",
	style: { "margin-top": "16px" }
}, Oo = {
	key: 0,
	class: "acc-picker-list"
}, ko = ["onClick"], Ao = { class: "acc-muted" }, jo = {
	class: "acc-table-wrap",
	style: { "margin-top": "12px" }
}, Mo = { class: "acc-table" }, No = { class: "acc-muted" }, Po = { class: "acc-num" }, Fo = ["onUpdate:modelValue"], Io = ["onUpdate:modelValue"], Lo = { class: "acc-num" }, Ro = ["onClick"], zo = { key: 0 }, Bo = { key: 0 }, Vo = { class: "acc-num" }, Ho = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Uo = ["disabled"], Wo = {
	key: 3,
	class: "acc-message acc-message-ok"
}, Go = {
	key: 4,
	class: "acc-message acc-message-bad"
}, Ko = { class: "acc-card" }, qo = { class: "acc-head" }, Jo = { class: "acc-table-wrap" }, Yo = { style: { "white-space": "nowrap" } }, Xo = ["onClick"], Zo = { class: "acc-muted" }, Qo = {
	key: 0,
	class: "acc-muted acc-small"
}, $o = { class: "acc-num" }, es = { class: "acc-noprint" }, ts = ["onClick"], ns = { key: 0 }, rs = {
	__name: "PurchaseReturns",
	setup(e) {
		let t = P([]), n = P(""), r = P(""), i = P(!1), a = P(!1), o = P(null), c = N({
			supplier: null,
			date: W.today,
			notes: "",
			items: []
		}), l = N({
			term: "",
			options: [],
			open: !1
		}), u = null, d = C(() => W.can.post && W.can.stock), f = C(() => c.items.reduce((e, t) => e + Number(t.quantity || 0) * Number(t.unit_cost || 0), 0));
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
			if (!window.confirm(`Cancel ${e.number}? The stock goes back in and the voucher is voided.`)) return;
			let i = await K(`purchase-returns/${e.id}/void`);
			i.ok ? (t.value = i.data.returns, r.value = `${e.number} cancelled.`) : n.value = i.error;
		}
		return j(p), (e, u) => (M(), E("div", null, [
			d.value && !i.value ? (M(), E("div", bo, [D("button", {
				type: "button",
				class: "acc-btn acc-btn-primary",
				onClick: m
			}, "New purchase return")])) : T("", !0),
			L(W).can.post && !L(W).can.stock ? (M(), E("p", xo, " A purchase return takes stock out, so it also needs the \"manage stock\" permission. ")) : T("", !0),
			i.value ? (M(), E("form", {
				key: 2,
				class: "acc-card",
				onSubmit: U(_, ["prevent"])
			}, [
				D("div", So, [u[7] ||= D("h2", null, "New purchase return", -1), D("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: u[0] ||= (e) => i.value = !1
				}, "Cancel")]),
				D("div", Co, [
					D("label", wo, [u[8] ||= D("span", null, "Supplier", -1), k($, {
						modelValue: c.supplier,
						"onUpdate:modelValue": u[1] ||= (e) => c.supplier = e,
						types: ["supplier"],
						placeholder: "Search suppliers"
					}, null, 8, ["modelValue"])]),
					D("label", To, [u[9] ||= D("span", null, "Date", -1), H(D("input", {
						"onUpdate:modelValue": u[2] ||= (e) => c.date = e,
						type: "date",
						class: "acc-input",
						required: ""
					}, null, 512), [[B, c.date]])]),
					D("label", Eo, [u[10] ||= D("span", null, "Reason or note", -1), H(D("input", {
						"onUpdate:modelValue": u[3] ||= (e) => c.notes = e,
						type: "text",
						class: "acc-input",
						maxlength: "255"
					}, null, 512), [[B, c.notes]])])
				]),
				D("div", Do, [
					u[11] ||= D("span", null, "Add an item", -1),
					H(D("input", {
						"onUpdate:modelValue": u[4] ||= (e) => l.term = e,
						type: "search",
						class: "acc-input",
						placeholder: "Product name, SKU or barcode",
						autocomplete: "off",
						onInput: h,
						onKeydown: u[5] ||= vn(U((e) => l.options.length === 1 && g(l.options[0]), ["prevent"]), ["enter"])
					}, null, 544), [[B, l.term]]),
					l.open && l.options.length ? (M(), E("ul", Oo, [(M(!0), E(s, null, F(l.options, (e) => (M(), E("li", { key: `${e.product_id}-${e.variant_id}` }, [D("button", {
						type: "button",
						onClick: (t) => g(e)
					}, [O(I(e.name) + " ", 1), D("span", Ao, I(e.sku) + " · in stock " + I(e.stock), 1)], 8, ko)]))), 128))])) : T("", !0)
				]),
				D("div", jo, [D("table", Mo, [
					u[15] ||= D("thead", null, [D("tr", null, [
						D("th", null, "Item"),
						D("th", { class: "acc-num" }, "In stock"),
						D("th", {
							class: "acc-num",
							style: { width: "110px" }
						}, "Quantity"),
						D("th", {
							class: "acc-num",
							style: { width: "140px" }
						}, "Unit cost"),
						D("th", { class: "acc-num" }, "Total"),
						D("th", { style: { width: "40px" } })
					])], -1),
					D("tbody", null, [(M(!0), E(s, null, F(c.items, (e, t) => (M(), E("tr", { key: `${e.product_id}-${e.variant_id}` }, [
						D("td", null, [O(I(e.name) + " ", 1), D("span", No, I(e.sku), 1)]),
						D("td", Po, I(e.stock), 1),
						D("td", null, [H(D("input", {
							"onUpdate:modelValue": (t) => e.quantity = t,
							type: "number",
							min: "1",
							step: "1",
							class: "acc-input acc-num",
							"aria-label": "Quantity"
						}, null, 8, Fo), [[B, e.quantity]])]),
						D("td", null, [H(D("input", {
							"onUpdate:modelValue": (t) => e.unit_cost = t,
							type: "number",
							min: "0",
							step: "0.01",
							class: "acc-input acc-num",
							"aria-label": "Unit cost"
						}, null, 8, Io), [[B, e.unit_cost]])]),
						D("td", Lo, I(L(J)(Number(e.quantity || 0) * Number(e.unit_cost || 0))), 1),
						D("td", null, [D("button", {
							type: "button",
							class: "acc-btn acc-btn-small",
							"aria-label": "Remove item",
							onClick: (e) => c.items.splice(t, 1)
						}, " × ", 8, Ro)])
					]))), 128)), c.items.length ? T("", !0) : (M(), E("tr", zo, [...u[12] ||= [D("td", {
						colspan: "6",
						class: "acc-muted"
					}, "No items yet.", -1)]]))]),
					c.items.length ? (M(), E("tfoot", Bo, [D("tr", null, [
						u[13] ||= D("td", { colspan: "4" }, "Total", -1),
						D("td", Vo, I(L(J)(f.value)), 1),
						u[14] ||= D("td", null, null, -1)
					])])) : T("", !0)
				])]),
				n.value ? (M(), E("p", Ho, I(n.value), 1)) : T("", !0),
				D("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary",
					style: { "margin-top": "16px" },
					disabled: a.value
				}, I(a.value ? "Saving..." : "Post purchase return"), 9, Uo)
			], 32)) : T("", !0),
			r.value ? (M(), E("p", Wo, I(r.value), 1)) : T("", !0),
			n.value && !i.value ? (M(), E("p", Go, I(n.value), 1)) : T("", !0),
			D("section", Ko, [D("div", qo, [u[16] ||= D("h2", null, "Purchase returns", -1), D("button", {
				type: "button",
				class: "acc-btn acc-btn-small acc-noprint",
				onClick: u[6] ||= (e) => L(Q)(o.value, "purchase-returns")
			}, "Export CSV")]), D("div", Jo, [D("table", {
				ref_key: "table",
				ref: o,
				class: "acc-table"
			}, [u[18] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Date"),
				D("th", null, "Number"),
				D("th", null, "Supplier"),
				D("th", null, "Items"),
				D("th", { class: "acc-num" }, "Total"),
				D("th", null, "Status"),
				D("th", { class: "acc-noprint" })
			])], -1), D("tbody", null, [(M(!0), E(s, null, F(t.value, (e) => (M(), E("tr", { key: e.id }, [
				D("td", Yo, I(e.date), 1),
				D("td", null, [e.voucher_id ? (M(), E("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => L(W).openVoucher = e.voucher_id
				}, I(e.number), 9, Xo)) : (M(), E(s, { key: 1 }, [O(I(e.number), 1)], 64))]),
				D("td", null, I(e.supplier), 1),
				D("td", null, [(M(!0), E(s, null, F(e.items, (e, t) => (M(), E("div", { key: t }, [O(I(e.quantity) + " x " + I(e.name) + " ", 1), D("span", Zo, I(e.sku), 1)]))), 128)), e.notes ? (M(), E("div", Qo, I(e.notes), 1)) : T("", !0)]),
				D("td", $o, I(L(J)(e.total)), 1),
				D("td", null, [D("span", { class: A(["acc-badge", { "acc-badge-void": e.status === "void" }]) }, I(e.status === "void" ? "Cancelled" : "Posted"), 3)]),
				D("td", es, [L(W).can.manage && L(W).can.stock && e.status === "posted" ? (M(), E("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-small acc-btn-danger",
					onClick: (t) => v(e)
				}, " Cancel ", 8, ts)) : T("", !0)])
			]))), 128)), t.value.length ? T("", !0) : (M(), E("tr", ns, [...u[17] ||= [D("td", {
				colspan: "7",
				class: "acc-muted"
			}, "No purchase returns yet.", -1)]]))])], 512)])])
		]));
	}
}, is = { class: "acc-row" }, as = {
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "220px"
	}
}, os = ["label"], ss = ["value"], cs = {
	key: 0,
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "200px"
	}
}, ls = ["value"], us = {
	key: 1,
	class: "acc-field",
	style: {
		flex: "1",
		"min-width": "280px"
	}
}, ds = {
	key: 2,
	class: "acc-field",
	style: { width: "150px" }
}, fs = {
	class: "acc-field",
	style: { width: "150px" }
}, ps = ["disabled"], ms = {
	key: 0,
	class: "acc-message acc-message-bad"
}, hs = { class: "acc-head" }, gs = { class: "acc-muted acc-small" }, _s = { class: "acc-row acc-noprint" }, vs = {
	key: 0,
	class: "acc-table-wrap"
}, ys = { class: "acc-table" }, bs = ["onClick"], xs = { class: "acc-num" }, Ss = { class: "acc-total" }, Cs = { class: "acc-num" }, ws = ["onClick"], Ts = { class: "acc-num" }, Es = { class: "acc-total" }, Ds = ["onClick"], Os = { class: "acc-num" }, ks = { class: "acc-total" }, As = { class: "acc-num" }, js = { class: "acc-total" }, Ms = {
	key: 1,
	class: "acc-table-wrap"
}, Ns = { class: "acc-table" }, Ps = { class: "acc-group" }, Fs = { colspan: "2" }, Is = ["onClick"], Ls = { class: "acc-total" }, Rs = { class: "acc-num" }, zs = { class: "acc-total" }, Bs = { class: "acc-num" }, Vs = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Hs = {
	key: 2,
	class: "acc-table-wrap"
}, Us = { class: "acc-table" }, Ws = ["onClick"], Gs = { class: "acc-num" }, Ks = { class: "acc-num" }, qs = { class: "acc-num" }, Js = { class: "acc-num" }, Ys = { class: "acc-num" }, Xs = { key: 0 }, Zs = { class: "acc-num" }, Qs = { class: "acc-num" }, $s = { class: "acc-num" }, ec = { class: "acc-num" }, tc = { class: "acc-num" }, nc = {
	key: 3,
	class: "acc-table-wrap"
}, rc = { class: "acc-table" }, ic = { class: "acc-num" }, ac = { class: "acc-num" }, oc = { class: "acc-group" }, sc = { class: "acc-num" }, cc = { style: { "white-space": "nowrap" } }, lc = ["onClick"], uc = { class: "acc-num" }, dc = { class: "acc-num" }, fc = { class: "acc-num" }, pc = { class: "acc-num" }, mc = {
	key: 4,
	class: "acc-table-wrap"
}, hc = { class: "acc-table" }, gc = ["onClick"], _c = { class: "acc-num" }, vc = { class: "acc-num" }, yc = { class: "acc-num" }, bc = { class: "acc-num" }, xc = { key: 0 }, Sc = { class: "acc-num" }, Cc = { class: "acc-num" }, wc = { class: "acc-num" }, Tc = { class: "acc-num" }, Ec = { class: "acc-num" }, Dc = {
	class: "acc-small acc-muted",
	style: { margin: "8px 0 0" }
}, Oc = { class: "acc-table-wrap" }, kc = { class: "acc-table" }, Ac = ["onClick"], jc = { class: "acc-num" }, Mc = { class: "acc-num" }, Nc = { class: "acc-num" }, Pc = { class: "acc-table-wrap" }, Fc = { class: "acc-table" }, Ic = { class: "acc-num" }, Lc = { class: "acc-num" }, Rc = { class: "acc-num" }, zc = { key: 0 }, Bc = { class: "acc-table-wrap" }, Vc = { class: "acc-table" }, Hc = ["onClick"], Uc = { class: "acc-num" }, Wc = { class: "acc-num" }, Gc = { key: 0 }, Kc = { class: "acc-num" }, qc = { class: "acc-table-wrap" }, Jc = { class: "acc-table" }, Yc = { class: "acc-num" }, Xc = { class: "acc-tiles" }, Zc = { class: "acc-tile" }, Qc = { class: "acc-tile" }, $c = { class: "acc-tile" }, el = { class: "acc-table-wrap" }, tl = { class: "acc-table" }, nl = ["onClick"], rl = { class: "acc-num" }, il = { class: "acc-num" }, al = { class: "acc-num" }, ol = { class: "acc-num" }, sl = { key: 0 }, cl = { class: "acc-table-wrap" }, ll = { class: "acc-table" }, ul = { class: "acc-num" }, dl = { class: "acc-num" }, fl = { class: "acc-num" }, pl = {
	key: 8,
	class: "acc-table-wrap"
}, ml = { class: "acc-table" }, hl = { class: "acc-num" }, gl = { class: "acc-num" }, _l = { class: "acc-total" }, vl = { class: "acc-num" }, yl = {
	key: 9,
	class: "acc-table-wrap"
}, bl = { class: "acc-table" }, xl = { class: "acc-group" }, Sl = { style: { "white-space": "nowrap" } }, Cl = ["onClick"], wl = { colspan: "5" }, Tl = { class: "acc-num" }, El = { class: "acc-num" }, Dl = { key: 0 }, Ol = { class: "acc-num" }, kl = { class: "acc-num" }, Al = {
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
			}
		], n = [...new Set(t.map((e) => e.group))], r = N({
			name: "profit-loss",
			from: Tn(),
			to: W.today,
			account_id: null,
			party: null
		}), i = P(null), a = P(""), o = P(""), c = P(!1), l = P(null), u = C(() => t.find((e) => e.name === r.name)), d = (e) => u.value.needs.includes(e), f = C(() => W.accounts.filter((e) => !u.value.kinds || u.value.kinds.includes(e.kind)));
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
		let v = C(() => t.find((e) => e.name === a.value)?.label || ""), y = C(() => i.value ? i.value.as_of ? `As of ${i.value.as_of}` : i.value.from ? `${i.value.from} to ${i.value.to}` : `Up to ${i.value.to}` : ""), b = C(() => [
			"ledger",
			"cash-book",
			"bank-book",
			"party-ledger"
		].includes(a.value)), x = () => window.print();
		return j(() => {
			W.openReport ? (h(W.openReport), W.openReport = null) : m();
		}), V(() => W.openReport, (e) => {
			e && (h(e), W.openReport = null);
		}), (e, u) => (M(), E("div", null, [D("form", {
			class: "acc-card acc-noprint",
			onSubmit: U(m, ["prevent"])
		}, [D("div", is, [
			D("label", as, [u[6] ||= D("span", null, "Report", -1), H(D("select", {
				"onUpdate:modelValue": u[0] ||= (e) => r.name = e,
				class: "acc-select",
				onChange: p
			}, [(M(), E(s, null, F(n, (e) => D("optgroup", {
				key: e,
				label: e
			}, [(M(!0), E(s, null, F(t.filter((t) => t.group === e), (e) => (M(), E("option", {
				key: e.name,
				value: e.name
			}, I(e.label), 9, ss))), 128))], 8, os)), 64))], 544), [[z, r.name]])]),
			d("account") ? (M(), E("label", cs, [u[7] ||= D("span", null, "Account", -1), H(D("select", {
				"onUpdate:modelValue": u[1] ||= (e) => r.account_id = e,
				class: "acc-select"
			}, [(M(!0), E(s, null, F(f.value, (e) => (M(), E("option", {
				key: e.id,
				value: e.id
			}, I(L(Y)(e)), 9, ls))), 128))], 512), [[z, r.account_id]])])) : T("", !0),
			d("party") ? (M(), E("div", us, [u[8] ||= D("span", null, "Party", -1), k($, {
				modelValue: r.party,
				"onUpdate:modelValue": u[2] ||= (e) => r.party = e
			}, null, 8, ["modelValue"])])) : T("", !0),
			d("range") ? (M(), E("label", ds, [u[9] ||= D("span", null, "From", -1), H(D("input", {
				"onUpdate:modelValue": u[3] ||= (e) => r.from = e,
				type: "date",
				class: "acc-input"
			}, null, 512), [[B, r.from]])])) : T("", !0),
			D("label", fs, [D("span", null, I(d("asof") ? "As of" : "To"), 1), H(D("input", {
				"onUpdate:modelValue": u[4] ||= (e) => r.to = e,
				type: "date",
				class: "acc-input",
				required: ""
			}, null, 512), [[B, r.to]])]),
			D("button", {
				type: "submit",
				class: "acc-btn acc-btn-primary",
				disabled: c.value
			}, I(c.value ? "Working..." : "Show"), 9, ps)
		]), o.value ? (M(), E("p", ms, I(o.value), 1)) : T("", !0)], 32), i.value ? (M(), E("section", {
			key: 0,
			ref_key: "results",
			ref: l,
			class: "acc-card"
		}, [D("div", hs, [D("div", null, [D("h2", null, I(v.value), 1), D("div", gs, [
			O(I(L(W).organization) + " ", 1),
			i.value.account ? (M(), E(s, { key: 0 }, [O(" · " + I(i.value.account.code) + " " + I(i.value.account.name), 1)], 64)) : T("", !0),
			i.value.party ? (M(), E(s, { key: 1 }, [O(" · " + I(i.value.party.name), 1)], 64)) : T("", !0),
			O(" · " + I(y.value), 1)
		])]), D("div", _s, [D("button", {
			type: "button",
			class: "acc-btn acc-btn-small",
			onClick: x
		}, "Print"), D("button", {
			type: "button",
			class: "acc-btn acc-btn-small",
			onClick: u[5] ||= (e) => L(Q)(l.value, a.value)
		}, "Export CSV")])]), a.value === "profit-loss" ? (M(), E("div", vs, [D("table", ys, [D("tbody", null, [
			u[13] ||= D("tr", { class: "acc-group" }, [D("td", { colspan: "2" }, "Income")], -1),
			(M(!0), E(s, null, F(i.value.income, (e) => (M(), E("tr", { key: e.id }, [D("td", null, [D("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, I(e.code) + " " + I(e.name), 9, bs)]), D("td", xs, I(L(J)(e.amount)), 1)]))), 128)),
			D("tr", Ss, [u[10] ||= D("td", null, "Total income", -1), D("td", Cs, I(L(J)(i.value.total_income) || "0.00"), 1)]),
			u[14] ||= D("tr", { class: "acc-group" }, [D("td", { colspan: "2" }, "Cost of goods sold")], -1),
			(M(!0), E(s, null, F(i.value.cost, (e) => (M(), E("tr", { key: e.id }, [D("td", null, [D("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, I(e.code) + " " + I(e.name), 9, ws)]), D("td", Ts, I(L(J)(e.amount)), 1)]))), 128)),
			D("tr", Es, [u[11] ||= D("td", null, "Gross profit", -1), D("td", { class: A(["acc-num", { "acc-neg": i.value.gross_profit < 0 }]) }, I(L(J)(i.value.gross_profit) || "0.00"), 3)]),
			u[15] ||= D("tr", { class: "acc-group" }, [D("td", { colspan: "2" }, "Expenses")], -1),
			(M(!0), E(s, null, F(i.value.expenses, (e) => (M(), E("tr", { key: e.id }, [D("td", null, [D("button", {
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, I(e.code) + " " + I(e.name), 9, Ds)]), D("td", Os, I(L(J)(e.amount)), 1)]))), 128)),
			D("tr", ks, [u[12] ||= D("td", null, "Total expenses", -1), D("td", As, I(L(J)(i.value.total_expenses) || "0.00"), 1)]),
			D("tr", js, [D("td", null, I(i.value.net_profit < 0 ? "Net loss" : "Net profit"), 1), D("td", { class: A(["acc-num", i.value.net_profit < 0 ? "acc-neg" : "acc-pos"]) }, I(L(J)(Math.abs(i.value.net_profit)) || "0.00"), 3)])
		])])])) : a.value === "balance-sheet" ? (M(), E("div", Ms, [D("table", Ns, [D("tbody", null, [(M(!0), E(s, null, F([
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
		], ([e, t, n]) => (M(), E(s, { key: e }, [
			D("tr", Ps, [D("td", Fs, I(e), 1)]),
			(M(!0), E(s, null, F(t, (e) => (M(), E("tr", { key: e.name }, [D("td", null, [e.id ? (M(), E("button", {
				key: 0,
				type: "button",
				class: "acc-link",
				onClick: (t) => g(e.id)
			}, I(e.code) + " " + I(e.name), 9, Is)) : (M(), E(s, { key: 1 }, [O(I(e.name), 1)], 64))]), D("td", { class: A(["acc-num", { "acc-neg": e.amount < 0 }]) }, I(L(J)(e.amount)), 3)]))), 128)),
			D("tr", Ls, [D("td", null, "Total " + I(e.toLowerCase()), 1), D("td", Rs, I(L(J)(n) || "0.00"), 1)])
		], 64))), 128)), D("tr", zs, [u[16] ||= D("td", null, "Liabilities plus equity", -1), D("td", Bs, I(L(J)(i.value.total_liabilities + i.value.total_equity) || "0.00"), 1)])])]), i.value.balanced ? T("", !0) : (M(), E("p", Vs, "The two sides do not match. Check for a voucher posted outside Accounts."))])) : a.value === "trial-balance" ? (M(), E("div", Hs, [D("table", Us, [
			u[19] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Code"),
				D("th", null, "Account"),
				D("th", { class: "acc-num" }, "Opening"),
				D("th", { class: "acc-num" }, "Debit"),
				D("th", { class: "acc-num" }, "Credit"),
				D("th", { class: "acc-num" }, "Closing debit"),
				D("th", { class: "acc-num" }, "Closing credit")
			])], -1),
			D("tbody", null, [(M(!0), E(s, null, F(i.value.rows, (e) => (M(), E("tr", { key: e.id }, [
				D("td", null, I(e.code), 1),
				D("td", null, [D("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => g(e.id)
				}, I(e.name), 9, Ws)]),
				D("td", Gs, I(L(J)(e.opening)), 1),
				D("td", Ks, I(L(J)(e.debit)), 1),
				D("td", qs, I(L(J)(e.credit)), 1),
				D("td", Js, I(L(J)(e.closing_debit)), 1),
				D("td", Ys, I(L(J)(e.closing_credit)), 1)
			]))), 128)), i.value.rows.length ? T("", !0) : (M(), E("tr", Xs, [...u[17] ||= [D("td", {
				colspan: "7",
				class: "acc-muted"
			}, "Nothing posted in this period.", -1)]]))]),
			D("tfoot", null, [D("tr", null, [
				u[18] ||= D("td", { colspan: "2" }, "Total", -1),
				D("td", Zs, I(L(J)(i.value.totals.opening)), 1),
				D("td", Qs, I(L(J)(i.value.totals.debit)), 1),
				D("td", $s, I(L(J)(i.value.totals.credit)), 1),
				D("td", ec, I(L(J)(i.value.totals.closing_debit)), 1),
				D("td", tc, I(L(J)(i.value.totals.closing_credit)), 1)
			])])
		])])) : b.value ? (M(), E("div", nc, [D("table", rc, [
			D("thead", null, [D("tr", null, [
				u[20] ||= D("th", null, "Date", -1),
				u[21] ||= D("th", null, "Voucher", -1),
				u[22] ||= D("th", null, "Type", -1),
				D("th", null, I(a.value === "party-ledger" ? "Account" : "Party"), 1),
				u[23] ||= D("th", null, "Details", -1),
				D("th", ic, I(a.value === "cash-book" || a.value === "bank-book" ? "Received" : "Debit"), 1),
				D("th", ac, I(a.value === "cash-book" || a.value === "bank-book" ? "Paid" : "Credit"), 1),
				u[24] ||= D("th", { class: "acc-num" }, "Balance", -1)
			])]),
			D("tbody", null, [D("tr", oc, [u[25] ||= D("td", { colspan: "7" }, "Opening balance", -1), D("td", sc, I(L(J)(i.value.opening) || "0.00"), 1)]), (M(!0), E(s, null, F(i.value.rows, (e, t) => (M(), E("tr", { key: t }, [
				D("td", cc, I(e.date), 1),
				D("td", null, [D("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => L(W).openVoucher = e.voucher_id
				}, I(e.number), 9, lc)]),
				D("td", null, I(L(Z)(e.type)), 1),
				D("td", null, I(a.value === "party-ledger" ? e.account : e.party), 1),
				D("td", null, I(e.text), 1),
				D("td", uc, I(L(J)(e.debit)), 1),
				D("td", dc, I(L(J)(e.credit)), 1),
				D("td", { class: A(["acc-num", { "acc-neg": e.balance < 0 }]) }, I(L(J)(e.balance) || "0.00"), 3)
			]))), 128))]),
			D("tfoot", null, [D("tr", null, [
				u[26] ||= D("td", { colspan: "5" }, "Closing balance", -1),
				D("td", fc, I(L(J)(i.value.debit)), 1),
				D("td", pc, I(L(J)(i.value.credit)), 1),
				D("td", { class: A(["acc-num", { "acc-neg": i.value.closing < 0 }]) }, I(L(J)(i.value.closing) || "0.00"), 3)
			])])
		]), u[27] ||= D("p", {
			class: "acc-small acc-muted",
			style: { margin: "8px 0 0" }
		}, " A positive balance is a debit balance (money you hold or are owed); a negative one is a credit balance (money you owe). ", -1)])) : a.value === "receivables" || a.value === "payables" ? (M(), E("div", mc, [D("table", hc, [
			D("thead", null, [D("tr", null, [
				D("th", null, I(a.value === "receivables" ? "Customer" : "Supplier"), 1),
				u[28] ||= D("th", { class: "acc-num" }, "0-30 days", -1),
				u[29] ||= D("th", { class: "acc-num" }, "31-60", -1),
				u[30] ||= D("th", { class: "acc-num" }, "61-90", -1),
				u[31] ||= D("th", { class: "acc-num" }, "Over 90", -1),
				u[32] ||= D("th", { class: "acc-num" }, "Balance", -1)
			])]),
			D("tbody", null, [(M(!0), E(s, null, F(i.value.rows, (e, t) => (M(), E("tr", { key: t }, [
				D("td", null, [e.id ? (M(), E("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => _(e)
				}, I(e.name), 9, gc)) : (M(), E(s, { key: 1 }, [O(I(e.name), 1)], 64))]),
				D("td", _c, I(L(J)(e.b0)), 1),
				D("td", vc, I(L(J)(e.b30)), 1),
				D("td", yc, I(L(J)(e.b60)), 1),
				D("td", bc, I(L(J)(e.b90)), 1),
				D("td", { class: A(["acc-num", { "acc-neg": e.balance < 0 }]) }, I(L(J)(e.balance)), 3)
			]))), 128)), i.value.rows.length ? T("", !0) : (M(), E("tr", xc, [...u[33] ||= [D("td", {
				colspan: "6",
				class: "acc-muted"
			}, "Nothing outstanding.", -1)]]))]),
			D("tfoot", null, [D("tr", null, [
				u[34] ||= D("td", null, "Total", -1),
				D("td", Sc, I(L(J)(i.value.totals.b0)), 1),
				D("td", Cc, I(L(J)(i.value.totals.b30)), 1),
				D("td", wc, I(L(J)(i.value.totals.b60)), 1),
				D("td", Tc, I(L(J)(i.value.totals.b90)), 1),
				D("td", Ec, I(L(J)(i.value.totals.balance) || "0.00"), 1)
			])])
		]), D("p", Dc, " A negative balance is an advance: " + I(a.value === "receivables" ? "the customer paid more than billed" : "you paid more than billed") + ". ", 1)])) : a.value === "cash-bank" ? (M(), E(s, { key: 5 }, [
			D("div", Oc, [D("table", kc, [u[35] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Account"),
				D("th", { class: "acc-num" }, "Opening"),
				D("th", { class: "acc-num" }, "Received"),
				D("th", { class: "acc-num" }, "Paid"),
				D("th", { class: "acc-num" }, "Closing")
			])], -1), D("tbody", null, [(M(!0), E(s, null, F(i.value.accounts, (e) => (M(), E("tr", { key: e.id }, [
				D("td", null, [D("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => g(e.id)
				}, I(e.code) + " " + I(e.name), 9, Ac)]),
				D("td", jc, I(L(J)(e.opening) || "0.00"), 1),
				D("td", Mc, I(L(J)(e.received)), 1),
				D("td", Nc, I(L(J)(e.paid)), 1),
				D("td", { class: A(["acc-num", { "acc-neg": e.closing < 0 }]) }, I(L(J)(e.closing) || "0.00"), 3)
			]))), 128))])])]),
			u[38] ||= D("h3", null, "Day by day (all cash and bank accounts)", -1),
			D("div", Pc, [D("table", Fc, [u[37] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Date"),
				D("th", { class: "acc-num" }, "Opening"),
				D("th", { class: "acc-num" }, "Received"),
				D("th", { class: "acc-num" }, "Paid"),
				D("th", { class: "acc-num" }, "Closing")
			])], -1), D("tbody", null, [(M(!0), E(s, null, F(i.value.days, (e) => (M(), E("tr", { key: e.date }, [
				D("td", null, I(e.date), 1),
				D("td", Ic, I(L(J)(e.opening) || "0.00"), 1),
				D("td", Lc, I(L(J)(e.received)), 1),
				D("td", Rc, I(L(J)(e.paid)), 1),
				D("td", { class: A(["acc-num", { "acc-neg": e.closing < 0 }]) }, I(L(J)(e.closing) || "0.00"), 3)
			]))), 128)), i.value.days.length ? T("", !0) : (M(), E("tr", zc, [...u[36] ||= [D("td", {
				colspan: "5",
				class: "acc-muted"
			}, "No cash or bank movement in this period.", -1)]]))])])])
		], 64)) : a.value === "income" || a.value === "expenses" ? (M(), E(s, { key: 6 }, [
			D("div", Bc, [D("table", Vc, [
				u[42] ||= D("thead", null, [D("tr", null, [
					D("th", null, "Account"),
					D("th", { class: "acc-num" }, "Amount"),
					D("th", { class: "acc-num" }, "Share")
				])], -1),
				D("tbody", null, [(M(!0), E(s, null, F(i.value.rows, (e) => (M(), E("tr", { key: e.id }, [
					D("td", null, [D("button", {
						type: "button",
						class: "acc-link",
						onClick: (t) => g(e.id)
					}, I(e.code) + " " + I(e.name), 9, Hc)]),
					D("td", Uc, I(L(J)(e.amount)), 1),
					D("td", Wc, I(i.value.total ? `${Math.round(e.amount / i.value.total * 100)}%` : ""), 1)
				]))), 128)), i.value.rows.length ? T("", !0) : (M(), E("tr", Gc, [...u[39] ||= [D("td", {
					colspan: "3",
					class: "acc-muted"
				}, "Nothing in this period.", -1)]]))]),
				D("tfoot", null, [D("tr", null, [
					u[40] ||= D("td", null, "Total", -1),
					D("td", Kc, I(L(J)(i.value.total) || "0.00"), 1),
					u[41] ||= D("td", null, null, -1)
				])])
			])]),
			u[44] ||= D("h3", null, "By month", -1),
			D("div", qc, [D("table", Jc, [u[43] ||= D("thead", null, [D("tr", null, [D("th", null, "Month"), D("th", { class: "acc-num" }, "Amount")])], -1), D("tbody", null, [(M(!0), E(s, null, F(i.value.months, (e) => (M(), E("tr", { key: e.month }, [D("td", null, I(e.month), 1), D("td", Yc, I(L(J)(e.amount)), 1)]))), 128))])])])
		], 64)) : a.value === "sales" || a.value === "purchases" ? (M(), E(s, { key: 7 }, [
			D("div", Xc, [
				D("div", Zc, [D("span", null, I(a.value === "sales" ? "Sales" : "Purchases") + " (" + I(i.value.count) + ")", 1), D("strong", null, I(L(q)(i.value.gross)), 1)]),
				D("div", Qc, [u[45] ||= D("span", null, "Returns", -1), D("strong", null, I(L(q)(i.value.returns)), 1)]),
				D("div", $c, [u[46] ||= D("span", null, "Net", -1), D("strong", null, I(L(q)(i.value.net)), 1)])
			]),
			D("h3", null, "By " + I(a.value === "sales" ? "customer" : "supplier"), 1),
			D("div", el, [D("table", tl, [D("thead", null, [D("tr", null, [
				D("th", null, I(a.value === "sales" ? "Customer" : "Supplier"), 1),
				u[47] ||= D("th", { class: "acc-num" }, "Bills", -1),
				u[48] ||= D("th", { class: "acc-num" }, "Amount", -1),
				u[49] ||= D("th", { class: "acc-num" }, "Returns", -1),
				u[50] ||= D("th", { class: "acc-num" }, "Net", -1)
			])]), D("tbody", null, [(M(!0), E(s, null, F(i.value.rows, (e, t) => (M(), E("tr", { key: t }, [
				D("td", null, [e.id ? (M(), E("button", {
					key: 0,
					type: "button",
					class: "acc-link",
					onClick: (t) => _(e)
				}, I(e.name), 9, nl)) : (M(), E(s, { key: 1 }, [O(I(e.name), 1)], 64))]),
				D("td", rl, I(e.count), 1),
				D("td", il, I(L(J)(e.gross)), 1),
				D("td", al, I(L(J)(e.returns)), 1),
				D("td", ol, I(L(J)(e.net)), 1)
			]))), 128)), i.value.rows.length ? T("", !0) : (M(), E("tr", sl, [...u[51] ||= [D("td", {
				colspan: "5",
				class: "acc-muted"
			}, "Nothing in this period.", -1)]]))])])]),
			u[53] ||= D("h3", null, "By day", -1),
			D("div", cl, [D("table", ll, [u[52] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Date"),
				D("th", { class: "acc-num" }, "Amount"),
				D("th", { class: "acc-num" }, "Returns"),
				D("th", { class: "acc-num" }, "Net")
			])], -1), D("tbody", null, [(M(!0), E(s, null, F(i.value.days, (e) => (M(), E("tr", { key: e.date }, [
				D("td", null, I(e.date), 1),
				D("td", ul, I(L(J)(e.gross)), 1),
				D("td", dl, I(L(J)(e.returns)), 1),
				D("td", fl, I(L(J)(e.net)), 1)
			]))), 128))])])])
		], 64)) : a.value === "tax" ? (M(), E("div", pl, [D("table", ml, [D("tbody", null, [
			D("tr", null, [u[54] ||= D("td", null, "Tax charged on sales", -1), D("td", hl, I(L(J)(i.value.output) || "0.00"), 1)]),
			D("tr", null, [u[55] ||= D("td", null, "Tax paid on purchases", -1), D("td", gl, I(L(J)(i.value.input) || "0.00"), 1)]),
			D("tr", _l, [D("td", null, I(i.value.payable < 0 ? "Refundable" : "Payable"), 1), D("td", vl, I(L(J)(Math.abs(i.value.payable)) || "0.00"), 1)])
		])])])) : a.value === "day-book" ? (M(), E("div", yl, [D("table", bl, [
			u[60] ||= D("thead", null, [D("tr", null, [
				D("th", null, "Date"),
				D("th", null, "Voucher"),
				D("th", null, "Account"),
				D("th", null, "Party"),
				D("th", null, "Details"),
				D("th", { class: "acc-num" }, "Debit"),
				D("th", { class: "acc-num" }, "Credit")
			])], -1),
			D("tbody", null, [(M(!0), E(s, null, F(i.value.rows, (e) => (M(), E(s, { key: e.id }, [D("tr", xl, [
				D("td", Sl, I(e.date), 1),
				D("td", null, [D("button", {
					type: "button",
					class: "acc-link",
					onClick: (t) => L(W).openVoucher = e.id
				}, I(e.number), 9, Cl)]),
				D("td", wl, [O(I(L(Z)(e.type)), 1), e.narration ? (M(), E(s, { key: 0 }, [O(" · " + I(e.narration), 1)], 64)) : T("", !0)])
			]), (M(!0), E(s, null, F(e.lines, (t, n) => (M(), E("tr", { key: `${e.id}-${n}` }, [
				u[56] ||= D("td", null, null, -1),
				u[57] ||= D("td", null, null, -1),
				D("td", null, I(t.account), 1),
				D("td", null, I(t.party), 1),
				D("td", null, I(t.memo), 1),
				D("td", Tl, I(L(J)(t.debit)), 1),
				D("td", El, I(L(J)(t.credit)), 1)
			]))), 128))], 64))), 128)), i.value.rows.length ? T("", !0) : (M(), E("tr", Dl, [...u[58] ||= [D("td", {
				colspan: "7",
				class: "acc-muted"
			}, "Nothing posted in this period.", -1)]]))]),
			D("tfoot", null, [D("tr", null, [
				u[59] ||= D("td", { colspan: "5" }, "Total", -1),
				D("td", Ol, I(L(J)(i.value.total)), 1),
				D("td", kl, I(L(J)(i.value.total)), 1)
			])])
		])])) : T("", !0)], 512)) : T("", !0)]));
	}
}, jl = { class: "acc-grid" }, Ml = { class: "acc-field" }, Nl = { class: "acc-field" }, Pl = ["value"], Fl = { class: "acc-field" }, Il = ["value"], Ll = { class: "acc-field" }, Rl = ["value"], zl = ["onUpdate:modelValue"], Bl = { class: "acc-card" }, Vl = ["disabled"], Hl = ["disabled"], Ul = {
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
		], r = N({
			lock_date: W.settings.lock_date || "",
			fiscal_start_month: W.settings.fiscal_start_month || 7,
			auto: { ...W.settings.auto },
			cash_account_id: W.settings.cash_account_id || null,
			bank_account_id: W.settings.bank_account_id || null
		}), i = P(null), a = P(""), o = (e, t) => {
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
		return (e, o) => (M(), E("div", null, [
			i.value ? (M(), E("p", {
				key: 0,
				class: A(["acc-message", i.value.ok ? "acc-message-ok" : "acc-message-bad"])
			}, I(i.value.text), 3)) : T("", !0),
			D("form", {
				class: "acc-card",
				onSubmit: U(c, ["prevent"])
			}, [
				o[10] ||= D("h2", null, "Books", -1),
				D("div", jl, [
					D("label", Ml, [o[4] ||= D("span", null, "Books closed up to (nothing can be posted or voided on or before this date)", -1), H(D("input", {
						"onUpdate:modelValue": o[0] ||= (e) => r.lock_date = e,
						type: "date",
						class: "acc-input"
					}, null, 512), [[B, r.lock_date]])]),
					D("label", Nl, [o[5] ||= D("span", null, "Financial year starts in", -1), H(D("select", {
						"onUpdate:modelValue": o[1] ||= (e) => r.fiscal_start_month = e,
						class: "acc-select"
					}, [(M(), E(s, null, F(t, (e, t) => D("option", {
						key: e,
						value: t + 1
					}, I(e), 9, Pl)), 64))], 512), [[
						z,
						r.fiscal_start_month,
						void 0,
						{ number: !0 }
					]])]),
					D("label", Fl, [o[7] ||= D("span", null, "Cash sales go into", -1), H(D("select", {
						"onUpdate:modelValue": o[2] ||= (e) => r.cash_account_id = e,
						class: "acc-select"
					}, [o[6] ||= D("option", { value: null }, "Cash in hand (default)", -1), (M(!0), E(s, null, F(L(X)((e) => e.kind === "cash"), (e) => (M(), E("option", {
						key: e.id,
						value: e.id
					}, I(L(Y)(e)), 9, Il))), 128))], 512), [[z, r.cash_account_id]])]),
					D("label", Ll, [o[9] ||= D("span", null, "Card, transfer and cheque payments go into", -1), H(D("select", {
						"onUpdate:modelValue": o[3] ||= (e) => r.bank_account_id = e,
						class: "acc-select"
					}, [o[8] ||= D("option", { value: null }, "Bank account (default)", -1), (M(!0), E(s, null, F(L(X)((e) => e.kind === "bank"), (e) => (M(), E("option", {
						key: e.id,
						value: e.id
					}, I(L(Y)(e)), 9, Rl))), 128))], 512), [[z, r.bank_account_id]])])
				]),
				o[11] ||= D("h3", null, "Post automatically", -1),
				(M(), E(s, null, F(n, ([e, t]) => D("label", {
					key: e,
					style: {
						display: "flex",
						gap: "8px",
						"align-items": "center",
						"margin-top": "6px"
					}
				}, [H(D("input", {
					"onUpdate:modelValue": (t) => r.auto[e] = t,
					type: "checkbox"
				}, null, 8, zl), [[R, r.auto[e]]]), D("span", null, I(t), 1)])), 64)),
				o[12] ||= D("div", {
					class: "acc-row",
					style: { "margin-top": "16px" }
				}, [D("button", {
					type: "submit",
					class: "acc-btn acc-btn-primary"
				}, "Save settings")], -1)
			], 32),
			D("section", Bl, [
				o[13] ||= D("h2", null, "Catch up", -1),
				o[14] ||= D("p", {
					class: "acc-muted",
					style: { margin: "0 0 12px" }
				}, " Posts vouchers for sales, payments, purchases, returns and stock corrections that have none yet, for example records made before Accounts was switched on. Safe to run again. ", -1),
				D("button", {
					type: "button",
					class: "acc-btn",
					disabled: a.value !== "",
					onClick: l
				}, I(a.value === "sync" ? "Working..." : "Post missing vouchers"), 9, Vl),
				o[15] ||= D("h3", null, "Opening stock", -1),
				o[16] ||= D("p", {
					class: "acc-muted",
					style: { margin: "0 0 12px" }
				}, " Sets the Inventory account to what the stock on hand is worth at purchase price, against Opening balance equity. Use it once when you start, after products and their costs are entered. ", -1),
				D("button", {
					type: "button",
					class: "acc-btn",
					disabled: a.value !== "",
					onClick: u
				}, I(a.value === "stock" ? "Working..." : "Match inventory to stock value"), 9, Hl)
			])
		]));
	}
}, Wl = { class: "acc-dialog" }, Gl = {
	key: 0,
	class: "acc-message acc-message-bad"
}, Kl = {
	key: 1,
	class: "acc-muted"
}, ql = { class: "acc-head" }, Jl = { class: "acc-badge" }, Yl = {
	key: 0,
	class: "acc-badge acc-badge-void"
}, Xl = { class: "acc-grid" }, Zl = { key: 0 }, Ql = { key: 1 }, $l = {
	key: 0,
	style: { margin: "12px 0 0" }
}, eu = {
	key: 1,
	class: "acc-message acc-message-bad"
}, tu = {
	class: "acc-table-wrap",
	style: { "margin-top": "12px" }
}, nu = { class: "acc-table" }, ru = { class: "acc-num" }, iu = { class: "acc-num" }, au = { class: "acc-num" }, ou = { class: "acc-num" }, su = {
	key: 2,
	class: "acc-muted acc-small",
	style: { "margin-top": "12px" }
}, cu = {
	key: 3,
	class: "acc-noprint",
	style: { "margin-top": "16px" }
}, lu = {
	key: 1,
	class: "acc-row"
}, uu = {
	class: "acc-field",
	style: { flex: "1" }
}, du = {
	__name: "VoucherDialog",
	setup(e) {
		let t = P(null), n = P(""), r = P(""), i = P(!1);
		async function a() {
			t.value = null, n.value = "";
			let e = await G(`vouchers/${W.openVoucher}`);
			e.ok ? t.value = e.data : n.value = e.error;
		}
		async function o() {
			if (!r.value.trim()) {
				n.value = "Write the reason for voiding.";
				return;
			}
			let e = await K(`vouchers/${t.value.id}/void`, { reason: r.value });
			e.ok ? (t.value = e.data.voucher, i.value = !1, r.value = "", n.value = "", W.voucherChanged = Date.now()) : n.value = e.error;
		}
		function c() {
			W.openVoucher = null;
		}
		let l = () => window.print();
		return j(a), V(() => W.openVoucher, (e) => e && a()), (e, a) => (M(), E("div", {
			class: "acc-overlay",
			role: "dialog",
			"aria-modal": "true",
			onClick: U(c, ["self"])
		}, [D("div", Wl, [
			n.value ? (M(), E("p", Gl, I(n.value), 1)) : T("", !0),
			!t.value && !n.value ? (M(), E("p", Kl, "Loading...")) : T("", !0),
			t.value ? (M(), E(s, { key: 2 }, [
				D("div", ql, [D("h2", null, [
					O(I(t.value.number) + " ", 1),
					D("span", Jl, I(L(Z)(t.value.type)), 1),
					t.value.status === "void" ? (M(), E("span", Yl, "Void")) : T("", !0)
				]), D("div", { class: "acc-row acc-noprint" }, [D("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: l
				}, "Print"), D("button", {
					type: "button",
					class: "acc-btn acc-btn-small",
					onClick: c
				}, "Close")])]),
				D("div", Xl, [
					D("div", null, [
						a[3] ||= D("span", { class: "acc-muted acc-small" }, "Date", -1),
						a[4] ||= D("br", null, null, -1),
						O(I(t.value.date), 1)
					]),
					D("div", null, [
						a[5] ||= D("span", { class: "acc-muted acc-small" }, "Amount", -1),
						a[6] ||= D("br", null, null, -1),
						O(I(L(q)(t.value.amount)), 1)
					]),
					t.value.payee ? (M(), E("div", Zl, [
						a[7] ||= D("span", { class: "acc-muted acc-small" }, "Party", -1),
						a[8] ||= D("br", null, null, -1),
						O(I(t.value.payee), 1)
					])) : T("", !0),
					t.value.reference ? (M(), E("div", Ql, [
						a[9] ||= D("span", { class: "acc-muted acc-small" }, "Reference", -1),
						a[10] ||= D("br", null, null, -1),
						O(I(t.value.reference), 1)
					])) : T("", !0)
				]),
				t.value.narration ? (M(), E("p", $l, I(t.value.narration), 1)) : T("", !0),
				t.value.void_reason ? (M(), E("p", eu, "Void: " + I(t.value.void_reason), 1)) : T("", !0),
				D("div", tu, [D("table", nu, [
					a[12] ||= D("thead", null, [D("tr", null, [
						D("th", null, "Account"),
						D("th", null, "Party"),
						D("th", null, "Note"),
						D("th", { class: "acc-num" }, "Debit"),
						D("th", { class: "acc-num" }, "Credit")
					])], -1),
					D("tbody", null, [(M(!0), E(s, null, F(t.value.lines, (e, t) => (M(), E("tr", { key: t }, [
						D("td", null, I(e.account), 1),
						D("td", null, I(e.party), 1),
						D("td", null, I(e.memo), 1),
						D("td", ru, I(L(J)(e.debit)), 1),
						D("td", iu, I(L(J)(e.credit)), 1)
					]))), 128))]),
					D("tfoot", null, [D("tr", null, [
						a[11] ||= D("td", { colspan: "3" }, "Total", -1),
						D("td", au, I(L(J)(t.value.amount)), 1),
						D("td", ou, I(L(J)(t.value.amount)), 1)
					])])
				])]),
				t.value.source_type ? (M(), E("p", su, " This voucher belongs to another record (a sale, purchase, asset or purchase return) and follows it. Change or cancel that record instead. ")) : L(W).can.manage && t.value.status === "posted" ? (M(), E("div", cu, [i.value ? (M(), E("div", lu, [
					D("label", uu, [a[13] ||= D("span", null, "Reason for voiding", -1), H(D("input", {
						"onUpdate:modelValue": a[1] ||= (e) => r.value = e,
						type: "text",
						class: "acc-input",
						maxlength: "255"
					}, null, 512), [[B, r.value]])]),
					D("button", {
						type: "button",
						class: "acc-btn acc-btn-danger",
						onClick: o
					}, "Void"),
					D("button", {
						type: "button",
						class: "acc-btn",
						onClick: a[2] ||= (e) => i.value = !1
					}, "Keep")
				])) : (M(), E("button", {
					key: 0,
					type: "button",
					class: "acc-btn acc-btn-danger acc-btn-small",
					onClick: a[0] ||= (e) => i.value = !0
				}, " Void this voucher "))])) : T("", !0)
			], 64)) : T("", !0)
		])]));
	}
}, fu = { class: "acc" }, pu = {
	key: 0,
	class: "acc-message acc-message-bad"
}, mu = {
	class: "acc-nav",
	"aria-label": "Accounts sections"
}, hu = ["aria-current", "onClick"], gu = {
	key: 2,
	class: "acc-muted"
}, _u = {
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
		let a = C(() => [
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
				name: "assets",
				label: "Assets"
			},
			{
				name: "employees",
				label: "Employees"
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
		]), o = P("overview"), c = P("");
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
		return j(async () => {
			let e = await Cn();
			e.ok || (c.value = e.error), l(), window.addEventListener("hashchange", l);
		}), ot(() => window.removeEventListener("hashchange", l)), (i, l) => (M(), E(s, null, [k(L(r), { title: e.title }, null, 8, ["title"]), k(L(t), null, {
			default: gn(() => [D("div", fu, [
				k(L(n), {
					title: "Accounts",
					description: "Vouchers, cash and bank, parties, and the books up to the balance sheet."
				}),
				c.value ? (M(), E("p", pu, I(c.value), 1)) : T("", !0),
				L(W).ready ? (M(), E(s, { key: 1 }, [
					D("nav", mu, [(M(!0), E(s, null, F(a.value, (e) => (M(), E("button", {
						key: e.name,
						type: "button",
						class: A(["acc-tab", { "acc-tab-on": o.value === e.name }]),
						"aria-current": o.value === e.name ? "page" : void 0,
						onClick: (t) => u(e.name)
					}, I(e.label), 11, hu))), 128))]),
					o.value === "overview" ? (M(), w(er, {
						key: 0,
						onReport: d,
						onGo: u
					})) : o.value === "vouchers" ? (M(), w(ri, { key: "all" })) : o.value === "expenses" ? (M(), w(ri, {
						key: "expense",
						preset: "expense"
					})) : o.value === "purchase-returns" ? (M(), w(rs, { key: 3 })) : o.value === "assets" ? (M(), w(Ta, { key: 4 })) : o.value === "employees" ? (M(), w(yo, {
						key: 5,
						onReport: d
					})) : o.value === "chart" ? (M(), w(Pi, {
						key: 6,
						onReport: d
					})) : o.value === "reports" ? (M(), w(Al, { key: 7 })) : o.value === "settings" ? (M(), w(Ul, { key: 8 })) : T("", !0),
					L(W).openVoucher ? (M(), w(du, { key: 9 })) : T("", !0)
				], 64)) : c.value ? T("", !0) : (M(), E("p", gu, "Loading..."))
			])]),
			_: 1
		})], 64));
	}
};
// plugins/accounts/ui/src/main.js
function vu(e) {
	e.i18n.addMessages("en", { title: "Accounts" }), e.registerPage("Accounts", _u);
}
export { vu as default };
