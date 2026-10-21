import { FieldPolicy, FieldReadFunction, TypePolicies, TypePolicy } from '@apollo/client/cache';
export type CashPaymentAliasKeySpecifier = ('description' | 'id' | 'masterId' | 'name' | 'showInCart' | 'uid' | CashPaymentAliasKeySpecifier)[];
export type CashPaymentAliasFieldPolicy = {
	description?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	masterId?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	showInCart?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CatalogFieldValueKeySpecifier = ('availableCount' | 'extraPay' | 'extraPayOriginal' | 'extraPayPercentage' | 'extraWork' | 'extraWorkPercentage' | 'fieldId' | 'fieldName' | 'groupName' | 'isDefault' | 'isDisplayRemainder' | 'isSelected' | 'optionName' | 'optionValue' | 'params' | 'parents' | 'type' | 'uid' | CatalogFieldValueKeySpecifier)[];
export type CatalogFieldValueFieldPolicy = {
	availableCount?: FieldPolicy<any> | FieldReadFunction<any>,
	extraPay?: FieldPolicy<any> | FieldReadFunction<any>,
	extraPayOriginal?: FieldPolicy<any> | FieldReadFunction<any>,
	extraPayPercentage?: FieldPolicy<any> | FieldReadFunction<any>,
	extraWork?: FieldPolicy<any> | FieldReadFunction<any>,
	extraWorkPercentage?: FieldPolicy<any> | FieldReadFunction<any>,
	fieldId?: FieldPolicy<any> | FieldReadFunction<any>,
	fieldName?: FieldPolicy<any> | FieldReadFunction<any>,
	groupName?: FieldPolicy<any> | FieldReadFunction<any>,
	isDefault?: FieldPolicy<any> | FieldReadFunction<any>,
	isDisplayRemainder?: FieldPolicy<any> | FieldReadFunction<any>,
	isSelected?: FieldPolicy<any> | FieldReadFunction<any>,
	optionName?: FieldPolicy<any> | FieldReadFunction<any>,
	optionValue?: FieldPolicy<any> | FieldReadFunction<any>,
	params?: FieldPolicy<any> | FieldReadFunction<any>,
	parents?: FieldPolicy<any> | FieldReadFunction<any>,
	type?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CatalogItemKeySpecifier = ('internalId' | CatalogItemKeySpecifier)[];
export type CatalogItemFieldPolicy = {
	internalId?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CheckoutPositionKeySpecifier = ('catalogItemId' | 'products' | 'uid' | CheckoutPositionKeySpecifier)[];
export type CheckoutPositionFieldPolicy = {
	catalogItemId?: FieldPolicy<any> | FieldReadFunction<any>,
	products?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CheckoutPriceDetailsKeySpecifier = ('catalogPrice' | 'denyReason' | 'hasInstallment' | 'price' | 'promoCodeDiscount' | 'saleDiscount' | 'strokePrice' | 'subscriptionFirstPrice' | 'subscriptionPrice' | CheckoutPriceDetailsKeySpecifier)[];
export type CheckoutPriceDetailsFieldPolicy = {
	catalogPrice?: FieldPolicy<any> | FieldReadFunction<any>,
	denyReason?: FieldPolicy<any> | FieldReadFunction<any>,
	hasInstallment?: FieldPolicy<any> | FieldReadFunction<any>,
	price?: FieldPolicy<any> | FieldReadFunction<any>,
	promoCodeDiscount?: FieldPolicy<any> | FieldReadFunction<any>,
	saleDiscount?: FieldPolicy<any> | FieldReadFunction<any>,
	strokePrice?: FieldPolicy<any> | FieldReadFunction<any>,
	subscriptionFirstPrice?: FieldPolicy<any> | FieldReadFunction<any>,
	subscriptionPrice?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CheckoutProductKeySpecifier = ('amount' | 'name' | CheckoutProductKeySpecifier)[];
export type CheckoutProductFieldPolicy = {
	amount?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>
};
export type ClientFormKeySpecifier = ('createdAt' | 'deletedAt' | 'id' | 'isDraft' | 'kind' | 'name' | 'orgId' | 'uid' | ClientFormKeySpecifier)[];
export type ClientFormFieldPolicy = {
	createdAt?: FieldPolicy<any> | FieldReadFunction<any>,
	deletedAt?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	isDraft?: FieldPolicy<any> | FieldReadFunction<any>,
	kind?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	orgId?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type ClientFormAnswerKeySpecifier = ('answer' | 'createdAt' | 'files' | 'questionId' | 'responseId' | 'uid' | 'variantId' | ClientFormAnswerKeySpecifier)[];
export type ClientFormAnswerFieldPolicy = {
	answer?: FieldPolicy<any> | FieldReadFunction<any>,
	createdAt?: FieldPolicy<any> | FieldReadFunction<any>,
	files?: FieldPolicy<any> | FieldReadFunction<any>,
	questionId?: FieldPolicy<any> | FieldReadFunction<any>,
	responseId?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>,
	variantId?: FieldPolicy<any> | FieldReadFunction<any>
};
export type ClientFormQuestionKeySpecifier = ('createdAt' | 'formId' | 'isMandatory' | 'kind' | 'orderIndex' | 'question' | 'uid' | 'variants' | ClientFormQuestionKeySpecifier)[];
export type ClientFormQuestionFieldPolicy = {
	createdAt?: FieldPolicy<any> | FieldReadFunction<any>,
	formId?: FieldPolicy<any> | FieldReadFunction<any>,
	isMandatory?: FieldPolicy<any> | FieldReadFunction<any>,
	kind?: FieldPolicy<any> | FieldReadFunction<any>,
	orderIndex?: FieldPolicy<any> | FieldReadFunction<any>,
	question?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>,
	variants?: FieldPolicy<any> | FieldReadFunction<any>
};
export type ClientFormQuestionVariantKeySpecifier = ('createdAt' | 'name' | 'orderIndex' | 'questionId' | 'uid' | ClientFormQuestionVariantKeySpecifier)[];
export type ClientFormQuestionVariantFieldPolicy = {
	createdAt?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	orderIndex?: FieldPolicy<any> | FieldReadFunction<any>,
	questionId?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type ClientFormSubmitExtraFieldsPayloadKeySpecifier = ('clientForms' | ClientFormSubmitExtraFieldsPayloadKeySpecifier)[];
export type ClientFormSubmitExtraFieldsPayloadFieldPolicy = {
	clientForms?: FieldPolicy<any> | FieldReadFunction<any>
};
export type ClientProfileKeySpecifier = ('hasSelfSubmittedOrder' | 'id' | ClientProfileKeySpecifier)[];
export type ClientProfileFieldPolicy = {
	hasSelfSubmittedOrder?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>
};
export type ContactsProfileKeySpecifier = ('email' | 'emails' | 'id' | 'messengers' | 'phone' | 'phones' | 'primaryEmail' | 'primaryPhone' | 'socials' | ContactsProfileKeySpecifier)[];
export type ContactsProfileFieldPolicy = {
	email?: FieldPolicy<any> | FieldReadFunction<any>,
	emails?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	messengers?: FieldPolicy<any> | FieldReadFunction<any>,
	phone?: FieldPolicy<any> | FieldReadFunction<any>,
	phones?: FieldPolicy<any> | FieldReadFunction<any>,
	primaryEmail?: FieldPolicy<any> | FieldReadFunction<any>,
	primaryPhone?: FieldPolicy<any> | FieldReadFunction<any>,
	socials?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CourseItemKeySpecifier = ('courseId' | 'courseMeta' | 'financeDocumentIds' | 'flowId' | 'prolongationDays' | 'tariffId' | CourseItemKeySpecifier)[];
export type CourseItemFieldPolicy = {
	courseId?: FieldPolicy<any> | FieldReadFunction<any>,
	courseMeta?: FieldPolicy<any> | FieldReadFunction<any>,
	financeDocumentIds?: FieldPolicy<any> | FieldReadFunction<any>,
	flowId?: FieldPolicy<any> | FieldReadFunction<any>,
	prolongationDays?: FieldPolicy<any> | FieldReadFunction<any>,
	tariffId?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CourseItemMetaKeySpecifier = ('courseKind' | 'courseName' | 'courseSubKind' | 'courseSubKindLabel' | 'webinarHasPassed' | 'webinarStartsAt' | CourseItemMetaKeySpecifier)[];
export type CourseItemMetaFieldPolicy = {
	courseKind?: FieldPolicy<any> | FieldReadFunction<any>,
	courseName?: FieldPolicy<any> | FieldReadFunction<any>,
	courseSubKind?: FieldPolicy<any> | FieldReadFunction<any>,
	courseSubKindLabel?: FieldPolicy<any> | FieldReadFunction<any>,
	webinarHasPassed?: FieldPolicy<any> | FieldReadFunction<any>,
	webinarStartsAt?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CoursePublicCustomKeySpecifier = ('catalogItems' | 'id' | 'kind' | 'name' | 'subKind' | 'subKindLabel' | 'tariffPerFlowDataItems' | 'tariffs' | 'uid' | CoursePublicCustomKeySpecifier)[];
export type CoursePublicCustomFieldPolicy = {
	catalogItems?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	kind?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	subKind?: FieldPolicy<any> | FieldReadFunction<any>,
	subKindLabel?: FieldPolicy<any> | FieldReadFunction<any>,
	tariffPerFlowDataItems?: FieldPolicy<any> | FieldReadFunction<any>,
	tariffs?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CourseTariffFlowPublicKeySpecifier = ('courseId' | 'courseTariffId' | 'flowId' | 'marketingBenefitsComputed' | 'priceDetails' | 'prolongation' | CourseTariffFlowPublicKeySpecifier)[];
export type CourseTariffFlowPublicFieldPolicy = {
	courseId?: FieldPolicy<any> | FieldReadFunction<any>,
	courseTariffId?: FieldPolicy<any> | FieldReadFunction<any>,
	flowId?: FieldPolicy<any> | FieldReadFunction<any>,
	marketingBenefitsComputed?: FieldPolicy<any> | FieldReadFunction<any>,
	priceDetails?: FieldPolicy<any> | FieldReadFunction<any>,
	prolongation?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CourseTariffPriceDetailsKeySpecifier = ('changeByTime' | 'kind' | CourseTariffPriceDetailsKeySpecifier)[];
export type CourseTariffPriceDetailsFieldPolicy = {
	changeByTime?: FieldPolicy<any> | FieldReadFunction<any>,
	kind?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CourseTariffPriceDetailsChangeByTimeKeySpecifier = ('items' | CourseTariffPriceDetailsChangeByTimeKeySpecifier)[];
export type CourseTariffPriceDetailsChangeByTimeFieldPolicy = {
	items?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CourseTariffPriceDetailsChangeByTimeItemKeySpecifier = ('finishesAt' | 'priceMarketing' | 'priceReal' | 'startsAt' | CourseTariffPriceDetailsChangeByTimeItemKeySpecifier)[];
export type CourseTariffPriceDetailsChangeByTimeItemFieldPolicy = {
	finishesAt?: FieldPolicy<any> | FieldReadFunction<any>,
	priceMarketing?: FieldPolicy<any> | FieldReadFunction<any>,
	priceReal?: FieldPolicy<any> | FieldReadFunction<any>,
	startsAt?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CourseTariffProlongationKeySpecifier = ('items' | CourseTariffProlongationKeySpecifier)[];
export type CourseTariffProlongationFieldPolicy = {
	items?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CourseTariffProlongationItemKeySpecifier = ('periodInDays' | 'price' | CourseTariffProlongationItemKeySpecifier)[];
export type CourseTariffProlongationItemFieldPolicy = {
	periodInDays?: FieldPolicy<any> | FieldReadFunction<any>,
	price?: FieldPolicy<any> | FieldReadFunction<any>
};
export type CourseTariffPublicCustomKeySpecifier = ('courseId' | 'flowBehaviour' | 'id' | 'isActive' | 'marketingBenefits' | 'name' | 'position' | 'ratesVisible' | 'uid' | 'withClientForm' | CourseTariffPublicCustomKeySpecifier)[];
export type CourseTariffPublicCustomFieldPolicy = {
	courseId?: FieldPolicy<any> | FieldReadFunction<any>,
	flowBehaviour?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	isActive?: FieldPolicy<any> | FieldReadFunction<any>,
	marketingBenefits?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	position?: FieldPolicy<any> | FieldReadFunction<any>,
	ratesVisible?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>,
	withClientForm?: FieldPolicy<any> | FieldReadFunction<any>
};
export type DepositTopupConfigKeySpecifier = ('bonusCurrencyId' | 'bonusCurrencyName' | 'limit' | 'rate' | DepositTopupConfigKeySpecifier)[];
export type DepositTopupConfigFieldPolicy = {
	bonusCurrencyId?: FieldPolicy<any> | FieldReadFunction<any>,
	bonusCurrencyName?: FieldPolicy<any> | FieldReadFunction<any>,
	limit?: FieldPolicy<any> | FieldReadFunction<any>,
	rate?: FieldPolicy<any> | FieldReadFunction<any>
};
export type DisplayCurrencyKeySpecifier = ('currency' | 'rate' | DisplayCurrencyKeySpecifier)[];
export type DisplayCurrencyFieldPolicy = {
	currency?: FieldPolicy<any> | FieldReadFunction<any>,
	rate?: FieldPolicy<any> | FieldReadFunction<any>
};
export type EmailKeySpecifier = ('email' | 'primary' | EmailKeySpecifier)[];
export type EmailFieldPolicy = {
	email?: FieldPolicy<any> | FieldReadFunction<any>,
	primary?: FieldPolicy<any> | FieldReadFunction<any>
};
export type EmailTransportKeySpecifier = ('email' | EmailTransportKeySpecifier)[];
export type EmailTransportFieldPolicy = {
	email?: FieldPolicy<any> | FieldReadFunction<any>
};
export type FileDataKeySpecifier = ('fileName' | 'url' | FileDataKeySpecifier)[];
export type FileDataFieldPolicy = {
	fileName?: FieldPolicy<any> | FieldReadFunction<any>,
	url?: FieldPolicy<any> | FieldReadFunction<any>
};
export type FileMetaKeySpecifier = ('customInfo' | 'lastModified' | 'mimeType' | 'name' | 'size' | 'url' | FileMetaKeySpecifier)[];
export type FileMetaFieldPolicy = {
	customInfo?: FieldPolicy<any> | FieldReadFunction<any>,
	lastModified?: FieldPolicy<any> | FieldReadFunction<any>,
	mimeType?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	size?: FieldPolicy<any> | FieldReadFunction<any>,
	url?: FieldPolicy<any> | FieldReadFunction<any>
};
export type FinanceDocumentKeySpecifier = ('deletedAt' | 'fileName' | 'kind' | 'name' | 'required' | 'uid' | 'url' | FinanceDocumentKeySpecifier)[];
export type FinanceDocumentFieldPolicy = {
	deletedAt?: FieldPolicy<any> | FieldReadFunction<any>,
	fileName?: FieldPolicy<any> | FieldReadFunction<any>,
	kind?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	required?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>,
	url?: FieldPolicy<any> | FieldReadFunction<any>
};
export type FlowPublicCustomKeySpecifier = ('colorStyle' | 'finishesAt' | 'id' | 'kind' | 'name' | 'startsAt' | 'uid' | FlowPublicCustomKeySpecifier)[];
export type FlowPublicCustomFieldPolicy = {
	colorStyle?: FieldPolicy<any> | FieldReadFunction<any>,
	finishesAt?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	kind?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	startsAt?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type ItemOrderConditionDataKeySpecifier = ('catalogItems' | 'shouldContainAll' | ItemOrderConditionDataKeySpecifier)[];
export type ItemOrderConditionDataFieldPolicy = {
	catalogItems?: FieldPolicy<any> | FieldReadFunction<any>,
	shouldContainAll?: FieldPolicy<any> | FieldReadFunction<any>
};
export type LandingCardFieldKeySpecifier = ('name' | 'state' | LandingCardFieldKeySpecifier)[];
export type LandingCardFieldFieldPolicy = {
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	state?: FieldPolicy<any> | FieldReadFunction<any>
};
export type LandingOrderPayloadKeySpecifier = ('denyReason' | 'order' | LandingOrderPayloadKeySpecifier)[];
export type LandingOrderPayloadFieldPolicy = {
	denyReason?: FieldPolicy<any> | FieldReadFunction<any>,
	order?: FieldPolicy<any> | FieldReadFunction<any>
};
export type LandingSiteKeySpecifier = ('background' | 'cardFields' | 'cartAuthMethods' | 'cartDefaultAuthMethod' | 'extraScript' | 'id' | 'registerAuthMethod' | 'searchEngineIndexingDisabled' | 'showFeedbackWidget' | 'verificationCode' | LandingSiteKeySpecifier)[];
export type LandingSiteFieldPolicy = {
	background?: FieldPolicy<any> | FieldReadFunction<any>,
	cardFields?: FieldPolicy<any> | FieldReadFunction<any>,
	cartAuthMethods?: FieldPolicy<any> | FieldReadFunction<any>,
	cartDefaultAuthMethod?: FieldPolicy<any> | FieldReadFunction<any>,
	extraScript?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	registerAuthMethod?: FieldPolicy<any> | FieldReadFunction<any>,
	searchEngineIndexingDisabled?: FieldPolicy<any> | FieldReadFunction<any>,
	showFeedbackWidget?: FieldPolicy<any> | FieldReadFunction<any>,
	verificationCode?: FieldPolicy<any> | FieldReadFunction<any>
};
export type LandingSitePrivateKeySpecifier = ('id' | 'uid' | LandingSitePrivateKeySpecifier)[];
export type LandingSitePrivateFieldPolicy = {
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type LandingTemplate__FragmentKeySpecifier = ('component' | 'components' | 'description' | 'favicon' | 'foo' | 'id' | 'name' | 'props' | 'uri' | LandingTemplate__FragmentKeySpecifier)[];
export type LandingTemplate__FragmentFieldPolicy = {
	component?: FieldPolicy<any> | FieldReadFunction<any>,
	components?: FieldPolicy<any> | FieldReadFunction<any>,
	description?: FieldPolicy<any> | FieldReadFunction<any>,
	favicon?: FieldPolicy<any> | FieldReadFunction<any>,
	foo?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	props?: FieldPolicy<any> | FieldReadFunction<any>,
	uri?: FieldPolicy<any> | FieldReadFunction<any>
};
export type LandingViewerUserRole_FragmentKeySpecifier = ('auths' | 'client' | 'contacts' | 'human' | 'id' | 'uid' | LandingViewerUserRole_FragmentKeySpecifier)[];
export type LandingViewerUserRole_FragmentFieldPolicy = {
	auths?: FieldPolicy<any> | FieldReadFunction<any>,
	client?: FieldPolicy<any> | FieldReadFunction<any>,
	contacts?: FieldPolicy<any> | FieldReadFunction<any>,
	human?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type LandintTemplatePayloadKeySpecifier = ('landingTemplate' | LandintTemplatePayloadKeySpecifier)[];
export type LandintTemplatePayloadFieldPolicy = {
	landingTemplate?: FieldPolicy<any> | FieldReadFunction<any>
};
export type LangRussianNounKeySpecifier = ('createdAt' | 'gender' | 'valueAccusative' | 'valueDative' | 'valueGenitive' | 'valueInstrumental' | 'valueNominative' | 'valuePrepositional' | LangRussianNounKeySpecifier)[];
export type LangRussianNounFieldPolicy = {
	createdAt?: FieldPolicy<any> | FieldReadFunction<any>,
	gender?: FieldPolicy<any> | FieldReadFunction<any>,
	valueAccusative?: FieldPolicy<any> | FieldReadFunction<any>,
	valueDative?: FieldPolicy<any> | FieldReadFunction<any>,
	valueGenitive?: FieldPolicy<any> | FieldReadFunction<any>,
	valueInstrumental?: FieldPolicy<any> | FieldReadFunction<any>,
	valueNominative?: FieldPolicy<any> | FieldReadFunction<any>,
	valuePrepositional?: FieldPolicy<any> | FieldReadFunction<any>
};
export type MasterClientProfileCommonKeySpecifier = ('extraFieldsAnswers' | 'id' | 'supervised' | 'uid' | MasterClientProfileCommonKeySpecifier)[];
export type MasterClientProfileCommonFieldPolicy = {
	extraFieldsAnswers?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	supervised?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type MasterClientRoleKeySpecifier = ('uid' | 'userId' | MasterClientRoleKeySpecifier)[];
export type MasterClientRoleFieldPolicy = {
	uid?: FieldPolicy<any> | FieldReadFunction<any>,
	userId?: FieldPolicy<any> | FieldReadFunction<any>
};
export type MasterProfileCustomKeySpecifier = ('cashPaymentAliases' | 'currency' | 'documents' | 'id' | 'installmentComment' | 'label' | 'orgPhoto' | 'uid' | MasterProfileCustomKeySpecifier)[];
export type MasterProfileCustomFieldPolicy = {
	cashPaymentAliases?: FieldPolicy<any> | FieldReadFunction<any>,
	currency?: FieldPolicy<any> | FieldReadFunction<any>,
	documents?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	installmentComment?: FieldPolicy<any> | FieldReadFunction<any>,
	label?: FieldPolicy<any> | FieldReadFunction<any>,
	orgPhoto?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type MessengerKeySpecifier = ('account' | 'service' | MessengerKeySpecifier)[];
export type MessengerFieldPolicy = {
	account?: FieldPolicy<any> | FieldReadFunction<any>,
	service?: FieldPolicy<any> | FieldReadFunction<any>
};
export type MutationKeySpecifier = ('authClientByPhone' | 'authCustomer' | 'clientFormSubmitExtraFields' | 'createLandingOrder' | 'createLandingTemplate' | 'deleteLandingTemplateCustom' | 'login' | 's3SignUpload' | 's3Upload' | 's3getSignedUrl' | 'sendSmsCode' | 'submitLandingOrder' | 'updateLandingOrder' | 'updateLandingTemplate' | MutationKeySpecifier)[];
export type MutationFieldPolicy = {
	authClientByPhone?: FieldPolicy<any> | FieldReadFunction<any>,
	authCustomer?: FieldPolicy<any> | FieldReadFunction<any>,
	clientFormSubmitExtraFields?: FieldPolicy<any> | FieldReadFunction<any>,
	createLandingOrder?: FieldPolicy<any> | FieldReadFunction<any>,
	createLandingTemplate?: FieldPolicy<any> | FieldReadFunction<any>,
	deleteLandingTemplateCustom?: FieldPolicy<any> | FieldReadFunction<any>,
	login?: FieldPolicy<any> | FieldReadFunction<any>,
	s3SignUpload?: FieldPolicy<any> | FieldReadFunction<any>,
	s3Upload?: FieldPolicy<any> | FieldReadFunction<any>,
	s3getSignedUrl?: FieldPolicy<any> | FieldReadFunction<any>,
	sendSmsCode?: FieldPolicy<any> | FieldReadFunction<any>,
	submitLandingOrder?: FieldPolicy<any> | FieldReadFunction<any>,
	updateLandingOrder?: FieldPolicy<any> | FieldReadFunction<any>,
	updateLandingTemplate?: FieldPolicy<any> | FieldReadFunction<any>
};
export type OrderCatalogItemMasterKeySpecifier = ('currency' | 'id' | 'uid' | OrderCatalogItemMasterKeySpecifier)[];
export type OrderCatalogItemMasterFieldPolicy = {
	currency?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type OrderCatalogItemOrgKeySpecifier = ('contacts' | 'displayCurrencies' | 'language' | 'sendingTransport' | OrderCatalogItemOrgKeySpecifier)[];
export type OrderCatalogItemOrgFieldPolicy = {
	contacts?: FieldPolicy<any> | FieldReadFunction<any>,
	displayCurrencies?: FieldPolicy<any> | FieldReadFunction<any>,
	language?: FieldPolicy<any> | FieldReadFunction<any>,
	sendingTransport?: FieldPolicy<any> | FieldReadFunction<any>
};
export type OrderCatalogItemOrgContactsKeySpecifier = ('primaryEmail' | OrderCatalogItemOrgContactsKeySpecifier)[];
export type OrderCatalogItemOrgContactsFieldPolicy = {
	primaryEmail?: FieldPolicy<any> | FieldReadFunction<any>
};
export type OrderCatalogItemOrgEmailTransportKeySpecifier = ('email' | OrderCatalogItemOrgEmailTransportKeySpecifier)[];
export type OrderCatalogItemOrgEmailTransportFieldPolicy = {
	email?: FieldPolicy<any> | FieldReadFunction<any>
};
export type OrderCatalogItemOrgSendingTransportKeySpecifier = ('emailTransport' | OrderCatalogItemOrgSendingTransportKeySpecifier)[];
export type OrderCatalogItemOrgSendingTransportFieldPolicy = {
	emailTransport?: FieldPolicy<any> | FieldReadFunction<any>
};
export type OrderCatalogItem_FragmentKeySpecifier = ('Tariff' | 'course' | 'depositTopup' | 'fieldValues' | 'id' | 'kind' | 'master' | 'name' | 'org' | 'partialPayment' | 'priceWithPromoCode' | 'promoCode' | 'reviews' | 'reviewsCount' | 'sales' | 'title' | 'uid' | 'unitPrice' | 'unitPriceOriginal' | OrderCatalogItem_FragmentKeySpecifier)[];
export type OrderCatalogItem_FragmentFieldPolicy = {
	Tariff?: FieldPolicy<any> | FieldReadFunction<any>,
	course?: FieldPolicy<any> | FieldReadFunction<any>,
	depositTopup?: FieldPolicy<any> | FieldReadFunction<any>,
	fieldValues?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	kind?: FieldPolicy<any> | FieldReadFunction<any>,
	master?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	org?: FieldPolicy<any> | FieldReadFunction<any>,
	partialPayment?: FieldPolicy<any> | FieldReadFunction<any>,
	priceWithPromoCode?: FieldPolicy<any> | FieldReadFunction<any>,
	promoCode?: FieldPolicy<any> | FieldReadFunction<any>,
	reviews?: FieldPolicy<any> | FieldReadFunction<any>,
	reviewsCount?: FieldPolicy<any> | FieldReadFunction<any>,
	sales?: FieldPolicy<any> | FieldReadFunction<any>,
	title?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>,
	unitPrice?: FieldPolicy<any> | FieldReadFunction<any>,
	unitPriceOriginal?: FieldPolicy<any> | FieldReadFunction<any>
};
export type OrderConditionKeySpecifier = ('data' | 'kind' | OrderConditionKeySpecifier)[];
export type OrderConditionFieldPolicy = {
	data?: FieldPolicy<any> | FieldReadFunction<any>,
	kind?: FieldPolicy<any> | FieldReadFunction<any>
};
export type OrderCustomKeySpecifier = ('availableBonusDiscount' | 'catalogPrice' | 'clientDiscount' | 'contractOfferIds' | 'id' | 'isMultiday' | 'partialPrices' | 'paymentUrl' | 'positions' | 'price' | 'priceDetails' | 'promoCode' | 'promoCodeDiscount' | 'saleDiscount' | 'salePrice' | 'status' | 'strokePrice' | 'subscriptionFirstPrice' | 'subscriptionPrice' | 'uid' | 'usedPartialPayment' | OrderCustomKeySpecifier)[];
export type OrderCustomFieldPolicy = {
	availableBonusDiscount?: FieldPolicy<any> | FieldReadFunction<any>,
	catalogPrice?: FieldPolicy<any> | FieldReadFunction<any>,
	clientDiscount?: FieldPolicy<any> | FieldReadFunction<any>,
	contractOfferIds?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	isMultiday?: FieldPolicy<any> | FieldReadFunction<any>,
	partialPrices?: FieldPolicy<any> | FieldReadFunction<any>,
	paymentUrl?: FieldPolicy<any> | FieldReadFunction<any>,
	positions?: FieldPolicy<any> | FieldReadFunction<any>,
	price?: FieldPolicy<any> | FieldReadFunction<any>,
	priceDetails?: FieldPolicy<any> | FieldReadFunction<any>,
	promoCode?: FieldPolicy<any> | FieldReadFunction<any>,
	promoCodeDiscount?: FieldPolicy<any> | FieldReadFunction<any>,
	saleDiscount?: FieldPolicy<any> | FieldReadFunction<any>,
	salePrice?: FieldPolicy<any> | FieldReadFunction<any>,
	status?: FieldPolicy<any> | FieldReadFunction<any>,
	strokePrice?: FieldPolicy<any> | FieldReadFunction<any>,
	subscriptionFirstPrice?: FieldPolicy<any> | FieldReadFunction<any>,
	subscriptionPrice?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>,
	usedPartialPayment?: FieldPolicy<any> | FieldReadFunction<any>
};
export type OrderPositionKeySpecifier = ('catalogItemId' | 'checkoutProducts' | 'item' | 'name' | 'parentId' | 'partialPayment' | 'price' | 'quantity' | 'sales' | 'uid' | 'usedCapacity' | 'work' | OrderPositionKeySpecifier)[];
export type OrderPositionFieldPolicy = {
	catalogItemId?: FieldPolicy<any> | FieldReadFunction<any>,
	checkoutProducts?: FieldPolicy<any> | FieldReadFunction<any>,
	item?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	parentId?: FieldPolicy<any> | FieldReadFunction<any>,
	partialPayment?: FieldPolicy<any> | FieldReadFunction<any>,
	price?: FieldPolicy<any> | FieldReadFunction<any>,
	quantity?: FieldPolicy<any> | FieldReadFunction<any>,
	sales?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>,
	usedCapacity?: FieldPolicy<any> | FieldReadFunction<any>,
	work?: FieldPolicy<any> | FieldReadFunction<any>
};
export type OrderReviewCustomKeySpecifier = ('client' | 'id' | 'meetExpectation' | 'rating' | 'reply' | 'text' | 'timeCreated' | 'uid' | OrderReviewCustomKeySpecifier)[];
export type OrderReviewCustomFieldPolicy = {
	client?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	meetExpectation?: FieldPolicy<any> | FieldReadFunction<any>,
	rating?: FieldPolicy<any> | FieldReadFunction<any>,
	reply?: FieldPolicy<any> | FieldReadFunction<any>,
	text?: FieldPolicy<any> | FieldReadFunction<any>,
	timeCreated?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type OrderReviewsConnectionKeySpecifier = ('edges' | OrderReviewsConnectionKeySpecifier)[];
export type OrderReviewsConnectionFieldPolicy = {
	edges?: FieldPolicy<any> | FieldReadFunction<any>
};
export type OrderReviewsEdgeKeySpecifier = ('node' | OrderReviewsEdgeKeySpecifier)[];
export type OrderReviewsEdgeFieldPolicy = {
	node?: FieldPolicy<any> | FieldReadFunction<any>
};
export type PartialPaymentKeySpecifier = ('complex' | 'complexDefaultUid' | 'firstPayment' | 'kind' | PartialPaymentKeySpecifier)[];
export type PartialPaymentFieldPolicy = {
	complex?: FieldPolicy<any> | FieldReadFunction<any>,
	complexDefaultUid?: FieldPolicy<any> | FieldReadFunction<any>,
	firstPayment?: FieldPolicy<any> | FieldReadFunction<any>,
	kind?: FieldPolicy<any> | FieldReadFunction<any>
};
export type PartialPaymentComplexItemKeySpecifier = ('description' | 'name' | 'triggerKind' | 'uid' | PartialPaymentComplexItemKeySpecifier)[];
export type PartialPaymentComplexItemFieldPolicy = {
	description?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	triggerKind?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type PartialPriceKeySpecifier = ('amount' | 'deadline' | 'name' | 'priority' | 'selectionUnitNames' | PartialPriceKeySpecifier)[];
export type PartialPriceFieldPolicy = {
	amount?: FieldPolicy<any> | FieldReadFunction<any>,
	deadline?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	priority?: FieldPolicy<any> | FieldReadFunction<any>,
	selectionUnitNames?: FieldPolicy<any> | FieldReadFunction<any>
};
export type PhoneKeySpecifier = ('number' | PhoneKeySpecifier)[];
export type PhoneFieldPolicy = {
	number?: FieldPolicy<any> | FieldReadFunction<any>
};
export type PhotoDataKeySpecifier = ('height' | 'size' | 'url' | 'width' | PhotoDataKeySpecifier)[];
export type PhotoDataFieldPolicy = {
	height?: FieldPolicy<any> | FieldReadFunction<any>,
	size?: FieldPolicy<any> | FieldReadFunction<any>,
	url?: FieldPolicy<any> | FieldReadFunction<any>,
	width?: FieldPolicy<any> | FieldReadFunction<any>
};
export type PriceDetailsKeySpecifier = ('choicePrice' | 'customDiscount' | 'hiddenPayments' | 'name' | 'promoCodeDiscount' | 'saleDiscount' | 'schemaMarkup' | 'strokePrice' | PriceDetailsKeySpecifier)[];
export type PriceDetailsFieldPolicy = {
	choicePrice?: FieldPolicy<any> | FieldReadFunction<any>,
	customDiscount?: FieldPolicy<any> | FieldReadFunction<any>,
	hiddenPayments?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	promoCodeDiscount?: FieldPolicy<any> | FieldReadFunction<any>,
	saleDiscount?: FieldPolicy<any> | FieldReadFunction<any>,
	schemaMarkup?: FieldPolicy<any> | FieldReadFunction<any>,
	strokePrice?: FieldPolicy<any> | FieldReadFunction<any>
};
export type PriceOrderConditionDataKeySpecifier = ('from' | 'kind' | 'to' | PriceOrderConditionDataKeySpecifier)[];
export type PriceOrderConditionDataFieldPolicy = {
	from?: FieldPolicy<any> | FieldReadFunction<any>,
	kind?: FieldPolicy<any> | FieldReadFunction<any>,
	to?: FieldPolicy<any> | FieldReadFunction<any>
};
export type PrivateApiLandingViewerKeySpecifier = ('id' | 'isEditor' | 'landing' | 'masterClientCommon' | 'user' | PrivateApiLandingViewerKeySpecifier)[];
export type PrivateApiLandingViewerFieldPolicy = {
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	isEditor?: FieldPolicy<any> | FieldReadFunction<any>,
	landing?: FieldPolicy<any> | FieldReadFunction<any>,
	masterClientCommon?: FieldPolicy<any> | FieldReadFunction<any>,
	user?: FieldPolicy<any> | FieldReadFunction<any>
};
export type PromoCode_FragmentKeySpecifier = ('activeFrom' | 'activeTill' | 'code' | 'id' | 'isActive' | 'unit' | 'value' | PromoCode_FragmentKeySpecifier)[];
export type PromoCode_FragmentFieldPolicy = {
	activeFrom?: FieldPolicy<any> | FieldReadFunction<any>,
	activeTill?: FieldPolicy<any> | FieldReadFunction<any>,
	code?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	isActive?: FieldPolicy<any> | FieldReadFunction<any>,
	unit?: FieldPolicy<any> | FieldReadFunction<any>,
	value?: FieldPolicy<any> | FieldReadFunction<any>
};
export type PublicLandingViewerKeySpecifier = ('checkoutPositions' | 'checkoutPriceDetails' | 'foo' | 'id' | 'landing' | 'master' | 'org' | 'registerAuthMethod' | 'sendingTransport' | PublicLandingViewerKeySpecifier)[];
export type PublicLandingViewerFieldPolicy = {
	checkoutPositions?: FieldPolicy<any> | FieldReadFunction<any>,
	checkoutPriceDetails?: FieldPolicy<any> | FieldReadFunction<any>,
	foo?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	landing?: FieldPolicy<any> | FieldReadFunction<any>,
	master?: FieldPolicy<any> | FieldReadFunction<any>,
	org?: FieldPolicy<any> | FieldReadFunction<any>,
	registerAuthMethod?: FieldPolicy<any> | FieldReadFunction<any>,
	sendingTransport?: FieldPolicy<any> | FieldReadFunction<any>
};
export type PublicMasterRoleKeySpecifier = ('contacts' | 'hasPromoCode' | 'master' | 'sendingTransport' | 'studentUrl' | 'uid' | PublicMasterRoleKeySpecifier)[];
export type PublicMasterRoleFieldPolicy = {
	contacts?: FieldPolicy<any> | FieldReadFunction<any>,
	hasPromoCode?: FieldPolicy<any> | FieldReadFunction<any>,
	master?: FieldPolicy<any> | FieldReadFunction<any>,
	sendingTransport?: FieldPolicy<any> | FieldReadFunction<any>,
	studentUrl?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type QueryKeySpecifier = ('course' | 'courses' | 'extraFieldsQuestions' | 'me' | 'orderCatalogItem' | 'promoCode' | 'staticFiles' | 'template' | 'templates' | 'viewer' | QueryKeySpecifier)[];
export type QueryFieldPolicy = {
	course?: FieldPolicy<any> | FieldReadFunction<any>,
	courses?: FieldPolicy<any> | FieldReadFunction<any>,
	extraFieldsQuestions?: FieldPolicy<any> | FieldReadFunction<any>,
	me?: FieldPolicy<any> | FieldReadFunction<any>,
	orderCatalogItem?: FieldPolicy<any> | FieldReadFunction<any>,
	promoCode?: FieldPolicy<any> | FieldReadFunction<any>,
	staticFiles?: FieldPolicy<any> | FieldReadFunction<any>,
	template?: FieldPolicy<any> | FieldReadFunction<any>,
	templates?: FieldPolicy<any> | FieldReadFunction<any>,
	viewer?: FieldPolicy<any> | FieldReadFunction<any>
};
export type RestApiPayloadKeySpecifier = ('customerId' | 'error' | 'message' | 'methods' | 'token' | RestApiPayloadKeySpecifier)[];
export type RestApiPayloadFieldPolicy = {
	customerId?: FieldPolicy<any> | FieldReadFunction<any>,
	error?: FieldPolicy<any> | FieldReadFunction<any>,
	message?: FieldPolicy<any> | FieldReadFunction<any>,
	methods?: FieldPolicy<any> | FieldReadFunction<any>,
	token?: FieldPolicy<any> | FieldReadFunction<any>
};
export type S3SignedUploadKeySpecifier = ('publicUrl' | 'uploadUrl' | S3SignedUploadKeySpecifier)[];
export type S3SignedUploadFieldPolicy = {
	publicUrl?: FieldPolicy<any> | FieldReadFunction<any>,
	uploadUrl?: FieldPolicy<any> | FieldReadFunction<any>
};
export type SaleCustomKeySpecifier = ('benefitAmount' | 'benefitItems' | 'benefitKind' | 'benefitUnit' | 'id' | 'isActive' | 'name' | 'orderCondition' | 'uid' | SaleCustomKeySpecifier)[];
export type SaleCustomFieldPolicy = {
	benefitAmount?: FieldPolicy<any> | FieldReadFunction<any>,
	benefitItems?: FieldPolicy<any> | FieldReadFunction<any>,
	benefitKind?: FieldPolicy<any> | FieldReadFunction<any>,
	benefitUnit?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	isActive?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	orderCondition?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type SaleOrderPositionKeySpecifier = ('benefitAmount' | 'benefitUnit' | 'isBest' | 'positionId' | 'saleId' | 'saleName' | SaleOrderPositionKeySpecifier)[];
export type SaleOrderPositionFieldPolicy = {
	benefitAmount?: FieldPolicy<any> | FieldReadFunction<any>,
	benefitUnit?: FieldPolicy<any> | FieldReadFunction<any>,
	isBest?: FieldPolicy<any> | FieldReadFunction<any>,
	positionId?: FieldPolicy<any> | FieldReadFunction<any>,
	saleId?: FieldPolicy<any> | FieldReadFunction<any>,
	saleName?: FieldPolicy<any> | FieldReadFunction<any>
};
export type SendingTransportKeySpecifier = ('emailTransport' | 'telegramTransport' | 'whatsAppTransport' | SendingTransportKeySpecifier)[];
export type SendingTransportFieldPolicy = {
	emailTransport?: FieldPolicy<any> | FieldReadFunction<any>,
	telegramTransport?: FieldPolicy<any> | FieldReadFunction<any>,
	whatsAppTransport?: FieldPolicy<any> | FieldReadFunction<any>
};
export type SocialKeySpecifier = ('account' | 'network' | SocialKeySpecifier)[];
export type SocialFieldPolicy = {
	account?: FieldPolicy<any> | FieldReadFunction<any>,
	network?: FieldPolicy<any> | FieldReadFunction<any>
};
export type StaticFileKeySpecifier = ('mimeType' | 'name' | 'relativePath' | 'type' | StaticFileKeySpecifier)[];
export type StaticFileFieldPolicy = {
	mimeType?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	relativePath?: FieldPolicy<any> | FieldReadFunction<any>,
	type?: FieldPolicy<any> | FieldReadFunction<any>
};
export type TelegramTransportKeySpecifier = ('botUsername' | TelegramTransportKeySpecifier)[];
export type TelegramTransportFieldPolicy = {
	botUsername?: FieldPolicy<any> | FieldReadFunction<any>
};
export type TimeUnitWithAmountKeySpecifier = ('amount' | 'unit' | TimeUnitWithAmountKeySpecifier)[];
export type TimeUnitWithAmountFieldPolicy = {
	amount?: FieldPolicy<any> | FieldReadFunction<any>,
	unit?: FieldPolicy<any> | FieldReadFunction<any>
};
export type UsedPartialPaymentKeySpecifier = ('complex' | 'kind' | UsedPartialPaymentKeySpecifier)[];
export type UsedPartialPaymentFieldPolicy = {
	complex?: FieldPolicy<any> | FieldReadFunction<any>,
	kind?: FieldPolicy<any> | FieldReadFunction<any>
};
export type UsedPartialPaymentComplexKeySpecifier = ('firstPaymentIndexes' | 'item' | UsedPartialPaymentComplexKeySpecifier)[];
export type UsedPartialPaymentComplexFieldPolicy = {
	firstPaymentIndexes?: FieldPolicy<any> | FieldReadFunction<any>,
	item?: FieldPolicy<any> | FieldReadFunction<any>
};
export type UserAuthKeySpecifier = ('key' | 'method' | UserAuthKeySpecifier)[];
export type UserAuthFieldPolicy = {
	key?: FieldPolicy<any> | FieldReadFunction<any>,
	method?: FieldPolicy<any> | FieldReadFunction<any>
};
export type UserHumanKeySpecifier = ('firstName' | 'id' | 'lastName' | 'middleName' | 'rawFirstName' | UserHumanKeySpecifier)[];
export type UserHumanFieldPolicy = {
	firstName?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	lastName?: FieldPolicy<any> | FieldReadFunction<any>,
	middleName?: FieldPolicy<any> | FieldReadFunction<any>,
	rawFirstName?: FieldPolicy<any> | FieldReadFunction<any>
};
export type UserProfileCustomKeySpecifier = ('auths' | 'avatarUrl' | 'client' | 'id' | 'name' | 'shortName' | 'uid' | UserProfileCustomKeySpecifier)[];
export type UserProfileCustomFieldPolicy = {
	auths?: FieldPolicy<any> | FieldReadFunction<any>,
	avatarUrl?: FieldPolicy<any> | FieldReadFunction<any>,
	client?: FieldPolicy<any> | FieldReadFunction<any>,
	id?: FieldPolicy<any> | FieldReadFunction<any>,
	name?: FieldPolicy<any> | FieldReadFunction<any>,
	shortName?: FieldPolicy<any> | FieldReadFunction<any>,
	uid?: FieldPolicy<any> | FieldReadFunction<any>
};
export type ViewerOrgProfileKeySpecifier = ('displayCurrencies' | 'language' | ViewerOrgProfileKeySpecifier)[];
export type ViewerOrgProfileFieldPolicy = {
	displayCurrencies?: FieldPolicy<any> | FieldReadFunction<any>,
	language?: FieldPolicy<any> | FieldReadFunction<any>
};
export type WhatsAppTransportKeySpecifier = ('name' | WhatsAppTransportKeySpecifier)[];
export type WhatsAppTransportFieldPolicy = {
	name?: FieldPolicy<any> | FieldReadFunction<any>
};
export type TypedTypePolicies = TypePolicies & {
	CashPaymentAlias?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CashPaymentAliasKeySpecifier | (() => undefined | CashPaymentAliasKeySpecifier),
		fields?: CashPaymentAliasFieldPolicy,
	},
	CatalogFieldValue?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CatalogFieldValueKeySpecifier | (() => undefined | CatalogFieldValueKeySpecifier),
		fields?: CatalogFieldValueFieldPolicy,
	},
	CatalogItem?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CatalogItemKeySpecifier | (() => undefined | CatalogItemKeySpecifier),
		fields?: CatalogItemFieldPolicy,
	},
	CheckoutPosition?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CheckoutPositionKeySpecifier | (() => undefined | CheckoutPositionKeySpecifier),
		fields?: CheckoutPositionFieldPolicy,
	},
	CheckoutPriceDetails?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CheckoutPriceDetailsKeySpecifier | (() => undefined | CheckoutPriceDetailsKeySpecifier),
		fields?: CheckoutPriceDetailsFieldPolicy,
	},
	CheckoutProduct?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CheckoutProductKeySpecifier | (() => undefined | CheckoutProductKeySpecifier),
		fields?: CheckoutProductFieldPolicy,
	},
	ClientForm?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | ClientFormKeySpecifier | (() => undefined | ClientFormKeySpecifier),
		fields?: ClientFormFieldPolicy,
	},
	ClientFormAnswer?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | ClientFormAnswerKeySpecifier | (() => undefined | ClientFormAnswerKeySpecifier),
		fields?: ClientFormAnswerFieldPolicy,
	},
	ClientFormQuestion?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | ClientFormQuestionKeySpecifier | (() => undefined | ClientFormQuestionKeySpecifier),
		fields?: ClientFormQuestionFieldPolicy,
	},
	ClientFormQuestionVariant?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | ClientFormQuestionVariantKeySpecifier | (() => undefined | ClientFormQuestionVariantKeySpecifier),
		fields?: ClientFormQuestionVariantFieldPolicy,
	},
	ClientFormSubmitExtraFieldsPayload?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | ClientFormSubmitExtraFieldsPayloadKeySpecifier | (() => undefined | ClientFormSubmitExtraFieldsPayloadKeySpecifier),
		fields?: ClientFormSubmitExtraFieldsPayloadFieldPolicy,
	},
	ClientProfile?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | ClientProfileKeySpecifier | (() => undefined | ClientProfileKeySpecifier),
		fields?: ClientProfileFieldPolicy,
	},
	ContactsProfile?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | ContactsProfileKeySpecifier | (() => undefined | ContactsProfileKeySpecifier),
		fields?: ContactsProfileFieldPolicy,
	},
	CourseItem?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CourseItemKeySpecifier | (() => undefined | CourseItemKeySpecifier),
		fields?: CourseItemFieldPolicy,
	},
	CourseItemMeta?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CourseItemMetaKeySpecifier | (() => undefined | CourseItemMetaKeySpecifier),
		fields?: CourseItemMetaFieldPolicy,
	},
	CoursePublicCustom?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CoursePublicCustomKeySpecifier | (() => undefined | CoursePublicCustomKeySpecifier),
		fields?: CoursePublicCustomFieldPolicy,
	},
	CourseTariffFlowPublic?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CourseTariffFlowPublicKeySpecifier | (() => undefined | CourseTariffFlowPublicKeySpecifier),
		fields?: CourseTariffFlowPublicFieldPolicy,
	},
	CourseTariffPriceDetails?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CourseTariffPriceDetailsKeySpecifier | (() => undefined | CourseTariffPriceDetailsKeySpecifier),
		fields?: CourseTariffPriceDetailsFieldPolicy,
	},
	CourseTariffPriceDetailsChangeByTime?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CourseTariffPriceDetailsChangeByTimeKeySpecifier | (() => undefined | CourseTariffPriceDetailsChangeByTimeKeySpecifier),
		fields?: CourseTariffPriceDetailsChangeByTimeFieldPolicy,
	},
	CourseTariffPriceDetailsChangeByTimeItem?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CourseTariffPriceDetailsChangeByTimeItemKeySpecifier | (() => undefined | CourseTariffPriceDetailsChangeByTimeItemKeySpecifier),
		fields?: CourseTariffPriceDetailsChangeByTimeItemFieldPolicy,
	},
	CourseTariffProlongation?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CourseTariffProlongationKeySpecifier | (() => undefined | CourseTariffProlongationKeySpecifier),
		fields?: CourseTariffProlongationFieldPolicy,
	},
	CourseTariffProlongationItem?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CourseTariffProlongationItemKeySpecifier | (() => undefined | CourseTariffProlongationItemKeySpecifier),
		fields?: CourseTariffProlongationItemFieldPolicy,
	},
	CourseTariffPublicCustom?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | CourseTariffPublicCustomKeySpecifier | (() => undefined | CourseTariffPublicCustomKeySpecifier),
		fields?: CourseTariffPublicCustomFieldPolicy,
	},
	DepositTopupConfig?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | DepositTopupConfigKeySpecifier | (() => undefined | DepositTopupConfigKeySpecifier),
		fields?: DepositTopupConfigFieldPolicy,
	},
	DisplayCurrency?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | DisplayCurrencyKeySpecifier | (() => undefined | DisplayCurrencyKeySpecifier),
		fields?: DisplayCurrencyFieldPolicy,
	},
	Email?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | EmailKeySpecifier | (() => undefined | EmailKeySpecifier),
		fields?: EmailFieldPolicy,
	},
	EmailTransport?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | EmailTransportKeySpecifier | (() => undefined | EmailTransportKeySpecifier),
		fields?: EmailTransportFieldPolicy,
	},
	FileData?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | FileDataKeySpecifier | (() => undefined | FileDataKeySpecifier),
		fields?: FileDataFieldPolicy,
	},
	FileMeta?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | FileMetaKeySpecifier | (() => undefined | FileMetaKeySpecifier),
		fields?: FileMetaFieldPolicy,
	},
	FinanceDocument?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | FinanceDocumentKeySpecifier | (() => undefined | FinanceDocumentKeySpecifier),
		fields?: FinanceDocumentFieldPolicy,
	},
	FlowPublicCustom?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | FlowPublicCustomKeySpecifier | (() => undefined | FlowPublicCustomKeySpecifier),
		fields?: FlowPublicCustomFieldPolicy,
	},
	ItemOrderConditionData?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | ItemOrderConditionDataKeySpecifier | (() => undefined | ItemOrderConditionDataKeySpecifier),
		fields?: ItemOrderConditionDataFieldPolicy,
	},
	LandingCardField?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | LandingCardFieldKeySpecifier | (() => undefined | LandingCardFieldKeySpecifier),
		fields?: LandingCardFieldFieldPolicy,
	},
	LandingOrderPayload?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | LandingOrderPayloadKeySpecifier | (() => undefined | LandingOrderPayloadKeySpecifier),
		fields?: LandingOrderPayloadFieldPolicy,
	},
	LandingSite?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | LandingSiteKeySpecifier | (() => undefined | LandingSiteKeySpecifier),
		fields?: LandingSiteFieldPolicy,
	},
	LandingSitePrivate?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | LandingSitePrivateKeySpecifier | (() => undefined | LandingSitePrivateKeySpecifier),
		fields?: LandingSitePrivateFieldPolicy,
	},
	LandingTemplate__Fragment?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | LandingTemplate__FragmentKeySpecifier | (() => undefined | LandingTemplate__FragmentKeySpecifier),
		fields?: LandingTemplate__FragmentFieldPolicy,
	},
	LandingViewerUserRole_Fragment?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | LandingViewerUserRole_FragmentKeySpecifier | (() => undefined | LandingViewerUserRole_FragmentKeySpecifier),
		fields?: LandingViewerUserRole_FragmentFieldPolicy,
	},
	LandintTemplatePayload?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | LandintTemplatePayloadKeySpecifier | (() => undefined | LandintTemplatePayloadKeySpecifier),
		fields?: LandintTemplatePayloadFieldPolicy,
	},
	LangRussianNoun?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | LangRussianNounKeySpecifier | (() => undefined | LangRussianNounKeySpecifier),
		fields?: LangRussianNounFieldPolicy,
	},
	MasterClientProfileCommon?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | MasterClientProfileCommonKeySpecifier | (() => undefined | MasterClientProfileCommonKeySpecifier),
		fields?: MasterClientProfileCommonFieldPolicy,
	},
	MasterClientRole?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | MasterClientRoleKeySpecifier | (() => undefined | MasterClientRoleKeySpecifier),
		fields?: MasterClientRoleFieldPolicy,
	},
	MasterProfileCustom?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | MasterProfileCustomKeySpecifier | (() => undefined | MasterProfileCustomKeySpecifier),
		fields?: MasterProfileCustomFieldPolicy,
	},
	Messenger?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | MessengerKeySpecifier | (() => undefined | MessengerKeySpecifier),
		fields?: MessengerFieldPolicy,
	},
	Mutation?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | MutationKeySpecifier | (() => undefined | MutationKeySpecifier),
		fields?: MutationFieldPolicy,
	},
	OrderCatalogItemMaster?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | OrderCatalogItemMasterKeySpecifier | (() => undefined | OrderCatalogItemMasterKeySpecifier),
		fields?: OrderCatalogItemMasterFieldPolicy,
	},
	OrderCatalogItemOrg?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | OrderCatalogItemOrgKeySpecifier | (() => undefined | OrderCatalogItemOrgKeySpecifier),
		fields?: OrderCatalogItemOrgFieldPolicy,
	},
	OrderCatalogItemOrgContacts?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | OrderCatalogItemOrgContactsKeySpecifier | (() => undefined | OrderCatalogItemOrgContactsKeySpecifier),
		fields?: OrderCatalogItemOrgContactsFieldPolicy,
	},
	OrderCatalogItemOrgEmailTransport?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | OrderCatalogItemOrgEmailTransportKeySpecifier | (() => undefined | OrderCatalogItemOrgEmailTransportKeySpecifier),
		fields?: OrderCatalogItemOrgEmailTransportFieldPolicy,
	},
	OrderCatalogItemOrgSendingTransport?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | OrderCatalogItemOrgSendingTransportKeySpecifier | (() => undefined | OrderCatalogItemOrgSendingTransportKeySpecifier),
		fields?: OrderCatalogItemOrgSendingTransportFieldPolicy,
	},
	OrderCatalogItem_Fragment?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | OrderCatalogItem_FragmentKeySpecifier | (() => undefined | OrderCatalogItem_FragmentKeySpecifier),
		fields?: OrderCatalogItem_FragmentFieldPolicy,
	},
	OrderCondition?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | OrderConditionKeySpecifier | (() => undefined | OrderConditionKeySpecifier),
		fields?: OrderConditionFieldPolicy,
	},
	OrderCustom?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | OrderCustomKeySpecifier | (() => undefined | OrderCustomKeySpecifier),
		fields?: OrderCustomFieldPolicy,
	},
	OrderPosition?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | OrderPositionKeySpecifier | (() => undefined | OrderPositionKeySpecifier),
		fields?: OrderPositionFieldPolicy,
	},
	OrderReviewCustom?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | OrderReviewCustomKeySpecifier | (() => undefined | OrderReviewCustomKeySpecifier),
		fields?: OrderReviewCustomFieldPolicy,
	},
	OrderReviewsConnection?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | OrderReviewsConnectionKeySpecifier | (() => undefined | OrderReviewsConnectionKeySpecifier),
		fields?: OrderReviewsConnectionFieldPolicy,
	},
	OrderReviewsEdge?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | OrderReviewsEdgeKeySpecifier | (() => undefined | OrderReviewsEdgeKeySpecifier),
		fields?: OrderReviewsEdgeFieldPolicy,
	},
	PartialPayment?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | PartialPaymentKeySpecifier | (() => undefined | PartialPaymentKeySpecifier),
		fields?: PartialPaymentFieldPolicy,
	},
	PartialPaymentComplexItem?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | PartialPaymentComplexItemKeySpecifier | (() => undefined | PartialPaymentComplexItemKeySpecifier),
		fields?: PartialPaymentComplexItemFieldPolicy,
	},
	PartialPrice?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | PartialPriceKeySpecifier | (() => undefined | PartialPriceKeySpecifier),
		fields?: PartialPriceFieldPolicy,
	},
	Phone?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | PhoneKeySpecifier | (() => undefined | PhoneKeySpecifier),
		fields?: PhoneFieldPolicy,
	},
	PhotoData?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | PhotoDataKeySpecifier | (() => undefined | PhotoDataKeySpecifier),
		fields?: PhotoDataFieldPolicy,
	},
	PriceDetails?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | PriceDetailsKeySpecifier | (() => undefined | PriceDetailsKeySpecifier),
		fields?: PriceDetailsFieldPolicy,
	},
	PriceOrderConditionData?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | PriceOrderConditionDataKeySpecifier | (() => undefined | PriceOrderConditionDataKeySpecifier),
		fields?: PriceOrderConditionDataFieldPolicy,
	},
	PrivateApiLandingViewer?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | PrivateApiLandingViewerKeySpecifier | (() => undefined | PrivateApiLandingViewerKeySpecifier),
		fields?: PrivateApiLandingViewerFieldPolicy,
	},
	PromoCode_Fragment?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | PromoCode_FragmentKeySpecifier | (() => undefined | PromoCode_FragmentKeySpecifier),
		fields?: PromoCode_FragmentFieldPolicy,
	},
	PublicLandingViewer?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | PublicLandingViewerKeySpecifier | (() => undefined | PublicLandingViewerKeySpecifier),
		fields?: PublicLandingViewerFieldPolicy,
	},
	PublicMasterRole?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | PublicMasterRoleKeySpecifier | (() => undefined | PublicMasterRoleKeySpecifier),
		fields?: PublicMasterRoleFieldPolicy,
	},
	Query?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | QueryKeySpecifier | (() => undefined | QueryKeySpecifier),
		fields?: QueryFieldPolicy,
	},
	RestApiPayload?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | RestApiPayloadKeySpecifier | (() => undefined | RestApiPayloadKeySpecifier),
		fields?: RestApiPayloadFieldPolicy,
	},
	S3SignedUpload?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | S3SignedUploadKeySpecifier | (() => undefined | S3SignedUploadKeySpecifier),
		fields?: S3SignedUploadFieldPolicy,
	},
	SaleCustom?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | SaleCustomKeySpecifier | (() => undefined | SaleCustomKeySpecifier),
		fields?: SaleCustomFieldPolicy,
	},
	SaleOrderPosition?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | SaleOrderPositionKeySpecifier | (() => undefined | SaleOrderPositionKeySpecifier),
		fields?: SaleOrderPositionFieldPolicy,
	},
	SendingTransport?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | SendingTransportKeySpecifier | (() => undefined | SendingTransportKeySpecifier),
		fields?: SendingTransportFieldPolicy,
	},
	Social?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | SocialKeySpecifier | (() => undefined | SocialKeySpecifier),
		fields?: SocialFieldPolicy,
	},
	StaticFile?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | StaticFileKeySpecifier | (() => undefined | StaticFileKeySpecifier),
		fields?: StaticFileFieldPolicy,
	},
	TelegramTransport?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | TelegramTransportKeySpecifier | (() => undefined | TelegramTransportKeySpecifier),
		fields?: TelegramTransportFieldPolicy,
	},
	TimeUnitWithAmount?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | TimeUnitWithAmountKeySpecifier | (() => undefined | TimeUnitWithAmountKeySpecifier),
		fields?: TimeUnitWithAmountFieldPolicy,
	},
	UsedPartialPayment?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | UsedPartialPaymentKeySpecifier | (() => undefined | UsedPartialPaymentKeySpecifier),
		fields?: UsedPartialPaymentFieldPolicy,
	},
	UsedPartialPaymentComplex?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | UsedPartialPaymentComplexKeySpecifier | (() => undefined | UsedPartialPaymentComplexKeySpecifier),
		fields?: UsedPartialPaymentComplexFieldPolicy,
	},
	UserAuth?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | UserAuthKeySpecifier | (() => undefined | UserAuthKeySpecifier),
		fields?: UserAuthFieldPolicy,
	},
	UserHuman?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | UserHumanKeySpecifier | (() => undefined | UserHumanKeySpecifier),
		fields?: UserHumanFieldPolicy,
	},
	UserProfileCustom?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | UserProfileCustomKeySpecifier | (() => undefined | UserProfileCustomKeySpecifier),
		fields?: UserProfileCustomFieldPolicy,
	},
	ViewerOrgProfile?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | ViewerOrgProfileKeySpecifier | (() => undefined | ViewerOrgProfileKeySpecifier),
		fields?: ViewerOrgProfileFieldPolicy,
	},
	WhatsAppTransport?: Omit<TypePolicy, "fields" | "keyFields"> & {
		keyFields?: false | WhatsAppTransportKeySpecifier | (() => undefined | WhatsAppTransportKeySpecifier),
		fields?: WhatsAppTransportFieldPolicy,
	}
};